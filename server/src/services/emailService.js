import nodemailer from 'nodemailer';
import { config, isEmailConfigured } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

let transporter = null;

function getTransporter() {
  if (!isEmailConfigured) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure,
      auth: { user: config.email.user, pass: config.email.password },
    });
  }
  return transporter;
}

/**
 * Send a password-reset email. When SMTP is not configured we stay fully
 * functional in development by returning a preview link; production fails
 * loudly instead of silently losing the reset request.
 */
export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  const transport = getTransporter();

  if (!transport) {
    if (config.isProduction) {
      throw ApiError.serviceUnavailable('Email delivery is not configured on this server');
    }
    console.info(`[auth] Password reset preview for ${to}: ${resetUrl}`);
    return { delivered: false, previewUrl: resetUrl };
  }

  try {
    await transport.sendMail({
      from: config.email.from,
      to,
      subject: 'Reset your Tangail Watch password',
      text: [
        `Hi ${name},`,
        '',
        'We received a request to reset your Tangail Watch password.',
        `Open this link within ${config.passwordResetTtlMinutes} minutes to choose a new password:`,
        resetUrl,
        '',
        'If you did not request this, you can safely ignore this email.',
        '',
        '— Tangail Watch',
      ].join('\n'),
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:auto;color:#0f172a">
          <h2 style="margin:0 0 12px">Reset your password</h2>
          <p>Hi ${escapeHtml(name)},</p>
          <p>We received a request to reset your Tangail Watch password.</p>
          <p>
            <a href="${escapeHtml(resetUrl)}" style="display:inline-block;background:#0b8a63;color:#fff;padding:12px 20px;border-radius:9999px;text-decoration:none;font-weight:700">
              Choose a new password
            </a>
          </p>
          <p style="color:#64748b;font-size:13px">This link expires in ${config.passwordResetTtlMinutes} minutes. If you did not request it, ignore this email.</p>
        </div>
      `,
    });
    return { delivered: true };
  } catch (error) {
    console.error('[auth] Failed to send password reset email:', error.message);
    throw ApiError.badGateway('Could not deliver the reset email. Please try again later.');
  }
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}
