import { createHash, randomBytes, timingSafeEqual } from 'crypto';

/**
 * Hash utility for password hashing and comparison.
 * Uses SHA-256 with salt. For production, consider upgrading to
 * bcrypt or argon2 by installing the corresponding package.
 */

/** Generate a random salt. */
export function generateSalt(length: number = 32): string {
  return randomBytes(length).toString('hex');
}

/** Hash a password with a given salt using SHA-256. */
export function hashPassword(password: string, salt: string): string {
  return createHash('sha256')
    .update(password + salt)
    .digest('hex');
}

/** Compare a plain password against a hashed password + salt. */
export function comparePassword(
  password: string,
  hashedPassword: string,
  salt: string,
): boolean {
  const hash = hashPassword(password, salt);
  const hashBuffer = Buffer.from(hash, 'hex');
  const hashedBuffer = Buffer.from(hashedPassword, 'hex');
  if (hashBuffer.length !== hashedBuffer.length) return false;
  return timingSafeEqual(hashBuffer, hashedBuffer);
}

/** Generate a SHA-256 hash of arbitrary data. */
export function sha256(data: string): string {
  return createHash('sha256').update(data).digest('hex');
}
