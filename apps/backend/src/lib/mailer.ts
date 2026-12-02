import nodemailer from 'nodemailer';

export interface ResetEmailPayload {
  to: string;
  fullName: string;
  resetUrl: string;
  expiresMinutes?: number;
}

export interface MailDeliveryResult {
  sent: boolean;
  skipped?: boolean;
  error?: string;
}

export function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

/**
 * Sends a time-limited password reset email over SMTP when configured.
 * Fails safely without throwing or exposing SMTP secrets.
 */
export async function sendPasswordResetEmail(
  payload: ResetEmailPayload
): Promise<MailDeliveryResult> {
  if (!isSmtpConfigured()) {
    return { sent: false, skipped: true };
  }

  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  const expiresMinutes = payload.expiresMinutes ?? 15;

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from,
      to: payload.to,
      subject: 'CentreGuard AI — Password Reset Request',
      text: [
        `Hello ${payload.fullName},`,
        '',
        `We received a request to reset your CentreGuard AI password.`,
        `Open the link below within ${expiresMinutes} minutes (single-use):`,
        payload.resetUrl,
        '',
        `If you did not request this change, you can safely ignore this email.`,
      ].join('\n'),
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #0f172a;">
          <h2 style="margin-bottom: 8px;">Reset Your CentreGuard AI Password</h2>
          <p>Hello ${payload.fullName},</p>
          <p>Click the button below within <strong>${expiresMinutes} minutes</strong> to choose a new password (this link is single-use):</p>
          <p style="margin: 20px 0;">
            <a href="${payload.resetUrl}" style="background-color: #4f46e5; color: #ffffff; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: 600;">
              Reset Password
            </a>
          </p>
          <p style="font-size: 12px; color: #475569;">Or copy this link: ${payload.resetUrl}</p>
          <p style="font-size: 12px; color: #64748b;">If you did not request this reset, please ignore this email.</p>
        </div>
      `,
    });

    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown SMTP error';
    console.error('SMTP email delivery failed:', message);
    return { sent: false, error: 'Email delivery failed' };
  }
}
