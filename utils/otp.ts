import 'server-only';
import { randomInt } from 'node:crypto';

/** Generate a cryptographically secure numeric code, preserving leading zeroes. */
export function generateOtp(length = 6): string {
  if (!Number.isInteger(length) || length < 1 || length > 32) {
    throw new RangeError('OTP length must be an integer between 1 and 32');
  }

  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += randomInt(0, 10).toString();
  }

  return code;
}
