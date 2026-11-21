import crypto from 'crypto';
import config from '../config/env.js';

// Ensure 32-byte key
const ENCRYPTION_KEY = Buffer.from(
  config.encryptionKey.padEnd(64, '0').slice(0, 64),
  'hex'
);

export function encryptBuffer(buffer) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  return {
    iv: iv.toString('hex'),
    encryptedData: encrypted,
  };
}

export function decryptBuffer(encryptedBuffer, ivHex) {
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
  return Buffer.concat([decipher.update(encryptedBuffer), decipher.final()]);
}

export function maskAadhaar(idNumber) {
  if (!idNumber) return 'XXXX-XXXX-XXXX';
  const clean = String(idNumber).replace(/\D/g, '');
  if (clean.length < 4) return 'XXXX-XXXX-XXXX';
  const last4 = clean.slice(-4);
  return `XXXX-XXXX-${last4}`;
}

export function generateOTP() {
  // Cryptographically secure 6-digit numeric OTP
  return crypto.randomInt(100000, 999999).toString();
}

