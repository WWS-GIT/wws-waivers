import { Resend } from 'resend';

function getResendClient() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY is not configured');
  }
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendAdvanceLink(
  email: string,
  captainName: string,
  token: string
) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const link = `${appUrl}/advance/${token}`;

  try {
    const resend = getResendClient();
    const data = await resend.emails.send({
      from: 'Wharfside Watersports <onboarding@resend.dev>', // Update with your verified domain
      to: email,
      subject: 'Complete Your Boat Rental Waiver',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Complete Your Boat Rental Waiver</title>
          </head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background-color: #0066cc; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0;">
              <h1 style="margin: 0;">Wharfside Watersports</h1>
            </div>
            <div style="background-color: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px;">
              <h2 style="color: #0066cc;">Hello ${captainName},</h2>
              <p>Thank you for choosing Wharfside Watersports for your boat rental in the US Virgin Islands!</p>
              <p>To expedite your check-in process, please complete your waiver and training ahead of time by clicking the button below:</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${link}" style="background-color: #0066cc; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">Complete Waiver</a>
              </div>
              <p style="color: #666; font-size: 14px;">Or copy and paste this link into your browser:</p>
              <p style="background-color: #eee; padding: 10px; border-radius: 3px; word-break: break-all; font-size: 14px;">${link}</p>
              <p style="margin-top: 30px;">The waiver process includes:</p>
              <ul>
                <li>A brief training video</li>
                <li>A short safety quiz</li>
                <li>Digital waiver signatures</li>
              </ul>
              <p>This link will expire in 72 hours.</p>
              <p style="margin-top: 30px;">If you have any questions, please don't hesitate to contact us.</p>
              <p>Safe boating!</p>
              <p style="font-weight: bold;">The Wharfside Watersports Team</p>
            </div>
            <div style="text-align: center; margin-top: 20px; padding: 20px; color: #999; font-size: 12px;">
              <p>This link will expire in 72 hours. If you did not request this waiver, please ignore this email.</p>
            </div>
          </body>
        </html>
      `,
    });

    return { success: true, data };
  } catch (error) {
    console.error('Failed to send email:', error);
    return { success: false, error };
  }
}
