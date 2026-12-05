import { z } from 'zod';

/** Accepts common Iranian mobile formats and stores them as 09xxxxxxxxx. */
export const iranianMobileSchema = z
  .string()
  .trim()
  .regex(/^(?:(?:\+|00)?98|0)?9\d{9}$/, 'شماره موبایل معتبر نیست')
  .transform((value) => {
    const digits = value.replace(/\D/g, '');
    if (digits.startsWith('0098')) return `0${digits.slice(4)}`;
    if (digits.startsWith('0')) return digits;
    return digits.startsWith('98') ? `0${digits.slice(2)}` : `0${digits}`;
  });

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value === '' ? undefined : value));

export const registerUserSchema = z
  .object({
    firstName: z.string().trim().min(1, 'نام الزامی است').max(80),
    lastName: optionalText(80),
    phone: iranianMobileSchema,
    email: z.email('ایمیل معتبر نیست').optional(),
    smsMarketingConsent: z.boolean().default(false),
  })
  .strict();

export const loginUserSchema = z
  .object({
    phone: iranianMobileSchema,
    action: z.enum(['SMS_CODE', 'PASSWORD']).default('SMS_CODE'),
    password: z.string().min(1).max(128).optional(),
  })
  .refine((data) => data.action !== 'PASSWORD' || Boolean(data.password), {
    message: 'گذرواژه الزامی است',
    path: ['password'],
  })
  .strict();

export const verifyUserPhoneSchema = z
  .object({
    phone: iranianMobileSchema,
    code: z
      .string()
      .trim()
      .regex(/^\d{4,8}$/, 'کد تأیید باید ۴ تا ۸ رقم باشد'),
  })
  .strict();

export const updateUserProfileSchema = z
  .object({
    firstName: z.string().trim().min(1, 'نام الزامی است').max(80).optional(),
    lastName: optionalText(80),
    email: z.email('ایمیل معتبر نیست').optional(),
    smsMarketingConsent: z.boolean().optional(),
    shebaNumber: z
      .string()
      .trim()
      .regex(/^(?:IR)?\d{24}$/i, 'شماره شبا معتبر نیست')
      .optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'حداقل یک فیلد برای ویرایش ارسال کنید',
  });

export type RegisterUserInput = z.infer<typeof registerUserSchema>;
export type LoginUserInput = z.infer<typeof loginUserSchema>;
export type VerifyUserPhoneInput = z.infer<typeof verifyUserPhoneSchema>;
export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>;
