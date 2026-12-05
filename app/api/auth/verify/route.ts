import { verifyUser } from '@/services/auth';
import connectDB from '@/utils/db';
import { verifyUserPhoneSchema } from '@/validators/user';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const { success, data, error } = verifyUserPhoneSchema.safeParse(body);

    if (!success || !data)
      return NextResponse.json(
        { message: error.issues[0]?.message ?? 'درخواست نامعتبر است.', data: null },
        { status: 400 },
      );

    const verifyData = await verifyUser(data.code, data.phone);

    if (!verifyData.success || !verifyData.data)
      return NextResponse.json(
        {
          message: verifyData.error?.message ?? 'خطا در تأیید شماره موبایل',
          data: null,
        },
        { status: verifyData.error?.status ?? 500 },
      );

    const ctx = await cookies();

    ctx.set('token', verifyData.data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });

    return NextResponse.json(
      { message: 'احراز هویت با موفقیت انجام شد', data: verifyData.data.user },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: 'خطا در ارتباط با سرور', data: null },
      { status: 500 },
    );
  }
}
