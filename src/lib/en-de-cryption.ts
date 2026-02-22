import { randomBytes } from 'crypto';
import { createCipheriv, createDecipheriv } from 'crypto';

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

export function encryptCode(text:string){
  const cipher = createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex'); // Crypto algorithms work in blocks, so some leftover bytes remain.
  return encrypted;
}

export function decryptCode(encryptedText:string){
  const decipher = createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(encryptedText, 'utf8', 'hex');
  decrypted += decipher.final('utf8'); // Crypto algorithms work in blocks, so some leftover bytes remain.
  return decrypted;
}

generatePerfectlySecureCode()