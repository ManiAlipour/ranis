import User from '@/models/User';
import { generateToken, hashOtp } from '@/utils/auth';
import { generateOtp } from '@/utils/otp';
import { sendVerificationSms } from '@/utils/sms';

export async function registerUSer(
  firstName: string,
  phone: string,
  smsMarketingConsent: boolean,
) {
  try {
    const userExist = await User.findOne({ phone });

    if (userExist)
      return {
        success: false,
        data: null,
        error: {
          message: 'کاربری با این اطلاعات از قبل ثبت شده است.',
          status: 401,
        },
      };

    const code = generateOtp();
    const hashedCode = hashOtp(code);

    await sendVerificationSms({ mobile: phone, code });

    const user = await User.create({
      firstName,
      phone,
      phoneVerifiedCodeHash: hashedCode,
      smsMarketingConsent: smsMarketingConsent ?? true,
    });

    return {
      success: true,
      data: { user: user.toObject() },
      message: 'کاربر با موفقیت ساخته شد.',
    };
  } catch (error: any) {
    return {
      success: false,
      data: null,
      error: {
        message: error.message ?? 'خطا در دریافت اطلاعات',
        status: error.status ?? 500,
        ...error,
      },
    };
  }
}
