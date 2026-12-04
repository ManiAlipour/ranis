import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { UserRole } from '@/models/User';

function getSecret(name: 'OTP_HASH_SECRET' | 'JWT_SECRET'): string {
  const secret = process.env[name];
  if (!secret) throw new Error(`Missing ${name} environment variable`);
  if (Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error(`${name} must be at least 32 bytes long`);
  }
  return secret;
}

/** Return a keyed SHA-256 digest suitable for storing a short OTP. */
export function hashOtp(code: string): string {
  if (!code) throw new Error('OTP code is required');
  return createHmac('sha256', getSecret('OTP_HASH_SECRET'))
    .update(`ranis:otp:${code}`)
    .digest('hex');
}

/** Compare an OTP with its stored digest without leaking timing information. */
export function verifyOtp(code: string, digest: string): boolean {
  if (!code || !/^[a-f\d]{64}$/i.test(digest)) return false;

  const expected = Buffer.from(hashOtp(code), 'hex');
  const actual = Buffer.from(digest, 'hex');
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export type AuthTokenClaims = {
  userId: string;
  role: UserRole;
};

function base64Url(value: string): string {
  return Buffer.from(value).toString('base64url');
}

/** Create an HS256 JWT. The default lifetime is seven days. */
export function generateToken(
  claims: AuthTokenClaims,
  expiresInSeconds = 7 * 24 * 60 * 60,
): string {
  if (!claims.userId.trim()) throw new Error('User ID is required to create a token');
  if (!Number.isInteger(expiresInSeconds) || expiresInSeconds <= 0) {
    throw new RangeError('Token lifetime must be a positive integer number of seconds');
  }

  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64Url(
    JSON.stringify({ sub: claims.userId, role: claims.role, iat: now, exp: now + expiresInSeconds }),
  );
  const unsignedToken = `${header}.${payload}`;
  const signature = createHmac('sha256', getSecret('JWT_SECRET'))
    .update(unsignedToken)
    .digest('base64url');

  return `${unsignedToken}.${signature}`;
}
