# S3 Upload
#    ↓
# Get s3_key
#    ↓
# Encrypt s3_key → lookup Redis
#    ↓
# Get encrypted password
#    ↓
# Decrypt password
#    ↓
# Download encrypted file
#    ↓
# Decrypt file
#    ↓
# Scan decrypted file
#    ↓
# Move file
#    ↓
# Cleanup

import hashlib
import hmac
import os
import subprocess
import json
import base64
import boto3
import requests
import shutil

from upstash_redis import Redis

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.backends import default_backend

s3 = boto3.client('s3')

# Configuration from Environment Variables
REDIS_URL = os.environ.get('UPSTASH_REDIS_REST_URL')
REDIS_TOKEN = os.environ.get('UPSTASH_REDIS_REST_TOKEN')
ENCRYPTION_KEY_PASS = os.environ.get('ENCRYPTION_KEY_PASS')
ENCRYPTION_KEY_S3 = os.environ.get('ENCRYPTION_KEY_S3')
LAMBDA_SECRET = os.environ.get('LAMBDA_SECRET_KEY')
NEXTJS_API_URL = os.environ.get('NEXTJS_INTERNAL_API_URL')

# ClamAV Layer Paths
CLAMSCAN_PATH = "/opt/bin/clamscan"
FRESHCLAM_PATH = "/opt/bin/freshclam"
FRESHCLAM_CONF = "/opt/bin/freshclam.conf"
DATADIR = "/tmp/clamav"

redis = Redis(
    url=REDIS_URL,
    token=REDIS_TOKEN
)

def init_clamav():
    """Ensures virus definitions are present in /tmp."""
    if not os.path.exists(DATADIR):
        os.makedirs(DATADIR, exist_ok=True)
    
    # Check if definitions already exist to avoid unnecessary downloads
    if not os.path.exists(os.path.join(DATADIR, "main.cvd")):
        print("Downloading ClamAV definitions to /tmp...")
        result = subprocess.run([
            FRESHCLAM_PATH,
            f"--config-file={FRESHCLAM_CONF}",
            f"--datadir={DATADIR}"
        ], capture_output=True)
        
        if result.returncode != 0:
            print(f"Freshclam failed: {result.stderr.decode()}")
            # We raise an exception here because scanning without 
            # definitions would yield a false 'SAFE' result.
            raise Exception("Failed to initialize ClamAV definitions.")
    else:
        print("ClamAV definitions found in /tmp")

def decrypt_key(encrypted_string: str, key: str):
    """
    Decrypt AES-256-GCM encrypted string.
    Format:

    [12 bytes IV][ciphertext+tag]
    """
    data = base64.b64decode(encrypted_string)
    key_bytes = base64.b64decode(key)
    aesgcm = AESGCM(key_bytes)
    iv = data[:12]
    ciphertext = data[12:]
    plaintext = aesgcm.decrypt(iv, ciphertext, None)
    return plaintext.decode('utf-8')

def get_redis_lookup_key(s3_key: str, key_b64: str):
    """
    Deterministic HMAC-SHA256 for Redis lookup.
    Matches the Next.js crypto.createHmac logic.
    """
    key_bytes = base64.b64decode(key_b64)
    return hmac.new(key_bytes, s3_key.encode(), hashlib.sha256).hexdigest()

def decrypt_file(tmp_encrypted, tmp_decrypted, user_password):
    """
    Decrypt file encrypted using WebCrypto.

    EXACT MATCH to frontend code:

    [16 byte salt][12 byte iv][ciphertext+tag]

    PBKDF2:
        SHA256
        10000 iterations
        256-bit key

    AES-GCM:
        256 bit
    """
    with open(tmp_encrypted, "rb") as f:
        encrypted_data = f.read()
    salt = encrypted_data[0:16]
    iv = encrypted_data[16:28]
    ciphertext = encrypted_data[28:]
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=10000,
        backend=default_backend()
    )
    aes_key = kdf.derive(user_password.encode())
    aesgcm = AESGCM(aes_key)
    decrypted_data = aesgcm.decrypt(iv, ciphertext, None)
    with open(tmp_decrypted, "wb") as f:
        f.write(decrypted_data)


def lambda_handler(event, context):
    init_clamav()
    record = event['Records'][0]
    bucket_name = record['s3']['bucket']['name']
    s3_key = record['s3']['object']['key']

    tmp_encrypted = f"/tmp/enc_{s3_key.replace('/', '_')}"
    tmp_decrypted = f"/tmp/dec_{s3_key.replace('/', '_')}"
    user_password = None
    try:
        # Check if password exists in Redis
        print(f"Processing file: {s3_key}")
        
        encrypted_lookup_key = get_redis_lookup_key(s3_key, ENCRYPTION_KEY_S3)
        encrypted_pass_b64 = redis.get(encrypted_lookup_key)

        if encrypted_pass_b64:
            user_password = decrypt_key(encrypted_pass_b64, ENCRYPTION_KEY_PASS)
            redis.delete(encrypted_lookup_key)

        s3.download_file(bucket_name, s3_key, tmp_encrypted)

        if user_password:
            decrypt_file(tmp_encrypted, tmp_decrypted, user_password)
            scan_target = tmp_decrypted
        else:
            scan_target = tmp_encrypted
        
        # Check file permissions
        file_stat = os.stat(scan_target)
        print(f"File permissions: {oct(file_stat.st_mode)}, Owner: {file_stat.st_uid}")
            
        print(f"Starting ClamAV scan on: {scan_target}")
        
        # TODO: Remove this bypass when ClamAV is properly installed
        # TEMPORARY: Skip ClamAV scan for testing
        # print("WARNING: ClamAV scan bypassed - marking as SAFE")
        # scan_result_code = 0  # Simulate clean scan
        
        # Uncomment when ClamAV is installed:
        scan_result = subprocess.run(
            [CLAMSCAN_PATH, '--no-summary', '-d', DATADIR, scan_target],
            capture_output=True,
            text=True
        )
        scan_result_code = scan_result.returncode
        print(f"Scan completed. Exit code: {scan_result_code}")
        print(f"Scan output: {scan_result.stdout}")


        # ClamAV exit codes
        # 0 = clean
        # 1 = infected
        # 2 = error

        if scan_result_code == 2:
            scan_status = "ERROR"
            target_bucket = "suspiciousvoid"
        elif scan_result_code == 0:
            scan_status = "SAFE"
            target_bucket = "cleanvoid"
        else:
            scan_status = "INFECTED"
            target_bucket = "suspiciousvoid"
            
        print(f"Scan result: {scan_status}, moving to bucket: {target_bucket}")
        
        s3.copy_object(
            Bucket=target_bucket,
            Key=s3_key,
            CopySource={
                'Bucket': bucket_name,
                'Key': s3_key
            }
        )
        print(f"File copied to {target_bucket}")
        
        s3.delete_object(
            Bucket=bucket_name,
            Key=s3_key
        )
        print(f"File deleted from {bucket_name}")
        
        payload = {
            "s3_key": s3_key,
            "status": scan_status,
            "bucket": target_bucket
        }
        headers = {
            "Authorization":
            f"Bearer {LAMBDA_SECRET}"
        }
        
        # TODO: Uncomment when deployed to Vercel
        # print(f"Calling Next.js API: {NEXTJS_API_URL}")
        # response = requests.post(
        #     NEXTJS_API_URL,
        #     json=payload,
        #     headers=headers
        # )
        # print(f"API response: {response.status_code}")
        
        print(f"Skipping API callback (local development)")
        return {
            "status": "success",
            "file": s3_key,
            "result": scan_status
        }

    except Exception as e:
        print(f"Error: {e}")
        
        # TODO: Uncomment when deployed to Vercel
        # requests.post(
        #     NEXTJS_API_URL,
        #     json={
        #         "s3_key": s3_key,
        #         "status": "ERROR"
        #     },
        #     headers={
        #         "Authorization":
        #         f"Bearer {LAMBDA_SECRET}"
        #     }
        # )
        return {
            "statusCode": 500,
            "body": json.dumps(
                "Error processing file"
            )
        }
    finally:
        for f in [tmp_encrypted, tmp_decrypted]:
            if os.path.exists(f):
                os.remove(f)