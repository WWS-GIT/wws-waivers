import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

let client: ReturnType<typeof twilio> | null = null;

function getClient() {
  if (!client && accountSid && authToken) {
    client = twilio(accountSid, authToken);
  }
  return client;
}

export async function sendAdvanceLinkSMS(
  phone: string,
  captainName: string,
  token: string
) {
  const twilioClient = getClient();

  if (!twilioClient || !fromNumber) {
    console.error('Twilio not configured');
    return { success: false, error: 'SMS service not configured' };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const link = `${appUrl}/advance/${token}`;

  try {
    const message = await twilioClient.messages.create({
      body: `Hello ${captainName}! Complete your Wharfside Watersports boat rental waiver here: ${link} (Link expires in 72 hours)`,
      from: fromNumber,
      to: phone,
    });

    return { success: true, data: message };
  } catch (error) {
    console.error('Failed to send SMS:', error);
    return { success: false, error };
  }
}
