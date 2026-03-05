import crypto from 'crypto';

/**
 * General Purpose AES-256-GCM Encryption
 * Compatible with the Python Lambda logic: [12 bytes IV][Ciphertext][16 bytes Tag]
 * @param rawText - The string you want to hide
 * @param base64Key - Your 32-byte base64 encoded master key from .env
 * @returns Base64 encoded string
 */
export function encryptText(rawText: string, base64Key: string): string {
  const key = Buffer.from(base64Key, 'base64');
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([
    cipher.update(rawText, 'utf8'),
    cipher.final()
  ]);
  const tag = cipher.getAuthTag();
  const combined = Buffer.concat([iv, encrypted, tag]);
  return combined.toString('base64');
}

/**
 * Creates HMAC-SHA256 hash for Redis lookup key
 * @param s3Key - The S3 key to hash
 * @param base64Key - Base64 encoded encryption key
 * @returns Hex string of HMAC
 */
export function createRedisLookupKey(s3Key: string, base64Key: string): string {
  const key = Buffer.from(base64Key, 'base64');
  return crypto.createHmac('sha256', key)
    .update(s3Key)
    .digest('hex');
}