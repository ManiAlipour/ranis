import connectDB from '@/utils/db';
import { NextRequest, NextResponse } from 'next/server';
import { registerUserSchema } from '@/validators/user';
import { registerUSer } from '@/services/auth';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const { success, data, error } = registerUserSchema.safeParse(body);

    if (!success || !data)
      return NextResponse.json(
        { data: null, message: error.issues[0]?.message ?? 'درخواست نامعتبر است.' },
        { status: 400 },
      );

    const registerData = await registerUSer(
      data.firstName,
      data.phone,
      data.smsMarketingConsent,
    );

    if (!registerData.success || !registerData.data)
      return NextResponse.json(
        {
          message: registerData.error?.message ?? 'خطا در ثبت‌نام',
          data: null,
        },
        { status: registerData.error?.status ?? 500 },
      );

    return NextResponse.json(
      { message: 'کد با موفقیت ارسال شد', data: registerData.data },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: 'خطا در ارتباط با سرور', data: null },
      { status: 500 },
    );
  }
}
