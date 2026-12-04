import 'server-only';

const SMS_IR_VERIFY_URL = 'https://api.sms.ir/v1/send/verify';

type SmsIrSuccessResponse = {
  status: number;
  message?: string;
  data?: {
    messageId: number;
    cost: number;
  };
};

type SendVerificationSmsOptions = {
  mobile: string;
  code: string;
  parameterName?: string;
};

export async function sendVerificationSms({
  mobile,
  code,
  parameterName = 'Code',
}: SendVerificationSmsOptions): Promise<SmsIrSuccessResponse['data']> {
  const apiKey = process.env.SMS_IR_API_KEY;
  const templateId = Number(process.env.SMS_IR_TEMPLATE_ID);

  if (!apiKey) {
    throw new Error('Missing SMS_IR_API_KEY environment variable');
  }
  if (!Number.isInteger(templateId) || templateId <= 0) {
    throw new Error('SMS_IR_TEMPLATE_ID must be a positive integer');
  }
  if (!mobile.trim()) {
    throw new Error('Mobile number is required');
  }
  if (!code.trim()) {
    throw new Error('Verification code is required');
  }
  if (!parameterName.trim()) {
    throw new Error('SMS template parameter name is required');
  }

  const response = await fetch(SMS_IR_VERIFY_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-API-KEY': apiKey,
    },
    body: JSON.stringify({
      mobile: mobile.trim(),
      templateId,
      parameters: [{ name: parameterName.trim(), value: code.trim() }],
    }),
    signal: AbortSignal.timeout(10_000),
  });

  let result: SmsIrSuccessResponse;
  try {
    result = (await response.json()) as SmsIrSuccessResponse;
  } catch {
    throw new Error(
      `SMS.ir returned an invalid response (HTTP ${response.status})`,
    );
  }

  if (!response.ok || result.status !== 1) {
    throw new Error(
      result.message || `SMS.ir request failed (HTTP ${response.status})`,
    );
  }

  return result.data;
}
