import { describe, it, expect, beforeEach } from 'vitest';
import { encrypt, decrypt } from './encryption';

describe('AES-256-GCM Encryption Utility', () => {
  beforeEach(() => {
    // 32-byte key in base64 (32 ASCII characters '01234567890123456789012345678901')
    process.env['ENCRYPTION_KEY'] = 'MDEyMzQ1Njc4OTAxMjM0NTY3ODkwMTIzNDU2Nzg5MDE=';
  });

  it('should encrypt and decrypt data correctly', () => {
    const originalText = 'Hello Nexus Real-Time Communication!';
    const buffer = Buffer.from(originalText, 'utf-8');

    const encrypted = encrypt(buffer);
    expect(encrypted.iv).toBeDefined();
    expect(encrypted.authTag).toBeDefined();
    expect(encrypted.encryptedData).toBeDefined();

    const decrypted = decrypt(encrypted.encryptedData, encrypted.iv, encrypted.authTag);
    expect(decrypted.toString('utf-8')).toBe(originalText);
  });

  it('should throw error if ENCRYPTION_KEY is missing', () => {
    delete process.env['ENCRYPTION_KEY'];
    const buffer = Buffer.from('test', 'utf-8');
    expect(() => encrypt(buffer)).toThrow('ENCRYPTION_KEY environment variable not set');
  });
});
