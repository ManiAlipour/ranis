import { loginUser } from '@/services/auth';
import connectDB from '@/utils/db';
import { loginUserSchema } from '@/validators/user';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    const parsed = loginUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? 'درخواست نامعتبر است.', data: null },
        { status: 400 },
      );
    }

    await connectDB();
    const result = await loginUser(parsed.data.phone, parsed.data.action, parsed.data.password);
    if (!result.success) {
      return NextResponse.json({ message: result.error.message, data: null }, { status: result.error.status });
    }

    if (result.data) {
      const cookieStore = await cookies();
      cookieStore.set('token', result.data.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 30 * 24 * 60 * 60,
      });
      return NextResponse.json({ message: result.message, data: result.data.user }, { status: 200 });
    }

    return NextResponse.json({ message: result.message, data: null }, { status: 200 });
  } catch {
    return NextResponse.json({ message: 'خطا در ارتباط با سرور', data: null }, { status: 500 });
  }
}
