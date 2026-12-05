import User from '@/models/User';
import { generateToken, hashOtp, verifyOtp } from '@/utils/auth';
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
      data: user.toObject(),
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

export async function verifyUser(code: string, phone: string) {
  try {
    const user = await User.findOne({ phone });

    if (!user)
      return {
        success: false,
        message: '',
        data: null,
        error: { message: 'کاربری یافت نشد.', status: 404 },
      };

    const isVerified = verifyOtp(code, user.phoneVerifiedCodeHash);

    if (!isVerified)
      return {
        success: false,
        data: null,
        message: '',
        error: { message: 'کد وارد شده نامعتبر', status: 400 },
      };

    user.phoneVerifiedAt = Date.now();
    user.status = 'ACTIVE';
    user.phoneVerifiedCodeHash = null;
    await user.save();

    const tokenExpireAt = 30 * 24 * 60 * 60;
    const token = generateToken(
      { userId: user._id, role: user.role },
      tokenExpireAt,
    );

    return {
      success: true,
      data: { user: user.toObject(), token },
      message: 'احراز هویت با موفقیت انجام شد.',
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
