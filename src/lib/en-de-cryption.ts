import { randomBytes } from 'crypto';
import { createCipheriv, createDecipheriv } from 'crypto';
import bcrypt from 'bcryptjs';
import { encryptText } from './crypto-server';

const SALT_ROUNDS = 10;

/**
 * Used to generate a secure code (retrieval code) default length of 6
 * @param length 
 * @returns 
 */
export function generatePerfectlySecureCode(length: number = 6): string {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const charLength = characters.length;
    let result = '';
    
    // Determine the max safe byte value to avoid modulo bias
    const maxSafeByte = 256 - (256 % charLength);
  
    while (result.length < length) {
      const byte = randomBytes(1)[0];
      if (byte < maxSafeByte) {
        result += characters[byte % charLength];
      }
    }
  
    return result;
}

const algorithm = "aes-256-cbc"
const key = Buffer.from(process.env.ENCRYPTION_KEY || '', 'hex'); // Since Buffer holds them in bytes which is needed by the cryptographic algos in our use, not string
const iv = Buffer.from(process.env.FIXED_IV || '', 'hex');

/**
 * Used for encrypting the retrieval code
 * @param text 
 * @returns 
 */
export function encryptCode(text:string){
  const cipher = createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex'); // Crypto algorithms work in blocks, so some leftover bytes remain.
  return encrypted;
}

/**
 * Used to Decrypt the stored encryptedCode for retreival check
 * @param encryptedText 
 * @returns 
 */
export function decryptCode(encryptedText:string){
  const decipher = createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(encryptedText, 'utf8', 'hex');
  decrypted += decipher.final('utf8'); // Crypto algorithms work in blocks, so some leftover bytes remain.
  return decrypted;
}

/**
 * Converts a plain text password into a one-way hash.
 */
export async function hashPassword(password: string): Promise<string> {
  // This generates a salt and hashes the password in one go
  // The salt is actually embedded inside the resulting string!
  return await bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Used to validate the password during the retrieval
 * @param password 
 * @param hash 
 * @returns 
 */
export async function verifyPassword(password: string, hash:string){
  return await bcrypt.compare(password, hash);
}

/**
 * Encrypts the password hash before storing in database using ENCRYPTION_KEY_PASS
 */
export function encryptPasswordHash(hash: string): string {
  return encryptText(hash, process.env.ENCRYPTION_KEY_PASS || '');
}

/**
 * Encrypts the S3 key before storing in database using ENCRYPTION_KEY_S3
 */
export function encryptS3Key(s3Key: string): string {
  return encryptText(s3Key, process.env.ENCRYPTION_KEY_S3 || '');
}