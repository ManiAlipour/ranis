import User from '@/models/User';
import bcrypt from 'bcrypt';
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
          status: 409,
        },
      };

    const code = generateOtp();
    const hashedCode = hashOtp(code);

    await sendVerificationSms({ mobile: phone, code });

    const user = await User.create({
      firstName,
      phone,
      phoneVerifiedCodeHash: hashedCode,
      phoneVerifiedCodeExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
      smsMarketingConsent: smsMarketingConsent ?? true,
    });

    const safeUser = user.toObject();
    delete safeUser.phoneVerifiedCodeHash;
    delete safeUser.phoneVerifiedCodeExpiresAt;
    return {
      success: true,
      data: safeUser,
      message: 'کاربر با موفقیت ساخته شد.',
    };
  } catch {
    return {
      success: false,
      data: null,
      error: {
        message: 'خطا در دریافت اطلاعات',
        status: 500,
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

    const isVerified = Boolean(
      user.phoneVerifiedCodeHash &&
      user.phoneVerifiedCodeExpiresAt &&
      user.phoneVerifiedCodeExpiresAt.getTime() > Date.now() &&
      verifyOtp(code, user.phoneVerifiedCodeHash),
    );

    if (!isVerified)
      return {
        success: false,
        data: null,
        message: '',
        error: { message: 'کد وارد شده نامعتبر', status: 400 },
      };

    user.phoneVerifiedAt = Date.now();
    user.status = 'ACTIVE';
    user.lastLoginAt = new Date();
    user.phoneVerifiedCodeHash = null;
    user.phoneVerifiedCodeExpiresAt = undefined;
    await user.save();

    const tokenExpireAt = 30 * 24 * 60 * 60;
    const token = generateToken(
      { userId: user._id.toString(), role: user.role },
      tokenExpireAt,
    );

    const safeUser = user.toObject();
    delete safeUser.phoneVerifiedCodeHash;
    delete safeUser.phoneVerifiedCodeExpiresAt;
    delete safeUser.passwordHash;
    return {
      success: true,
      data: { user: safeUser, token },
      message: 'احراز هویت با موفقیت انجام شد.',
    };
  } catch {
    return {
      success: false,
      data: null,
      error: {
        message: 'خطا در دریافت اطلاعات',
        status: 500,
      },
    };
  }
}

export async function loginUser(
  phone: string,
  action: 'SMS_CODE' | 'PASSWORD',
  password?: string,
) {
  try {
    const user = await User.findOne({ phone }).select('+passwordHash');
    if (!user || user.status !== 'ACTIVE' || !user.phoneVerifiedAt) {
      return {
        success: false as const,
        data: null,
        error: { message: 'اطلاعات ورود نامعتبر است.', status: 401 },
      };
    }

    if (action === 'SMS_CODE') {
      const code = generateOtp();
      await sendVerificationSms({ mobile: phone, code });
      user.phoneVerifiedCodeHash = hashOtp(code);
      user.phoneVerifiedCodeExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
      await user.save();
      return {
        success: true as const,
        data: null,
        message: 'کد ورود ارسال شد.',
      };
    }

    const validPassword = Boolean(
      user.passwordHash &&
      password &&
      (await bcrypt.compare(password, user.passwordHash)),
    );
    if (!validPassword) {
      return {
        success: false as const,
        data: null,
        error: { message: 'اطلاعات ورود نامعتبر است.', status: 401 },
      };
    }

    user.lastLoginAt = new Date();
    await user.save();
    const token = generateToken(
      { userId: user._id.toString(), role: user.role },
      30 * 24 * 60 * 60,
    );
    const safeUser = user.toObject();
    delete safeUser.passwordHash;
    return {
      success: true as const,
      data: { user: safeUser, token },
      message: 'ورود با موفقیت انجام شد.',
    };
  } catch {
    return {
      success: false as const,
      data: null,
      error: { message: 'خطا در دریافت اطلاعات', status: 500 },
    };
  }
}
