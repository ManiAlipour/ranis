import 'server-only';
import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import type { UserRole } from '@/models/User';
import User from '@/models/User';
import connectDB from '@/utils/db';

export type Session = { userId: string; role: UserRole };
export async function session(): Promise<Session | null> {
  const token = (await cookies()).get('token')?.value;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret || Buffer.byteLength(secret) < 32) return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || parts.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))) return null;
    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    const header: unknown = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8'));
    if (!header || typeof header !== 'object' || !('alg' in header) || header.alg !== 'HS256') return null;
    const expected = createHmac('sha256', secret).update(`${encodedHeader}.${encodedPayload}`).digest();
    const actual = Buffer.from(encodedSignature, 'base64url');
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const payload: unknown = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (!payload || typeof payload !== 'object' || !('sub' in payload) || typeof payload.sub !== 'string' || !('role' in payload) || typeof payload.role !== 'string' || !('exp' in payload) || typeof payload.exp !== 'number' || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    if (!['CUSTOMER', 'SUPPORT', 'STORE_MANAGER', 'ADMIN'].includes(payload.role)) return null;
    await connectDB();
    const user = await User.findById(payload.sub).select('_id role status');
    if (!user || user.status !== 'ACTIVE') return null;
    return { userId: user._id.toString(), role: user.role };

  } catch { return null; }
}
export async function requireUser() {
  const user = await session();
  return user ? { user, response: null } : { user: null, response: NextResponse.json({ message: 'ابتدا وارد حساب خود شوید.', data: null }, { status: 401 }) };
}
export function requireStaff(role: UserRole) { return role === 'ADMIN' || role === 'STORE_MANAGER' || role === 'SUPPORT'; }
export function fail(error: unknown) {
  if (error && typeof error === 'object' && 'code' in error && error.code === 11000) return NextResponse.json({ message: 'این مقدار قبلاً ثبت شده است.', data: null }, { status: 409 });
  console.error(error);
  return NextResponse.json({ message: 'خطا در پردازش درخواست.', data: null }, { status: 500 });
}
export function bad(message: string, status = 400) { return NextResponse.json({ message, data: null }, { status }); }
export async function jsonBody(req: Request): Promise<unknown> { try { return await req.json(); } catch { return null; } }
