import nodemailer from 'nodemailer';
import config from '../config/env.js';

let cachedTransporter = null;
let deliveryStatusCache = null;
let deliveryStatusCheckedAt = 0;
const DELIVERY_STATUS_CACHE_MS = 30_000;

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));
}

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  if (config.email.smtpUser && config.email.smtpPass) {
    cachedTransporter = nodemailer.createTransport({
      host: config.email.smtpHost,
      port: config.email.smtpPort,
      secure: config.email.smtpSecure,
      auth: {
        user: config.email.smtpUser,
        pass: config.email.smtpPass,
      },
    });
  }
  return cachedTransporter;
}

export class MailerService {
  static isConfigured() {
    return !!getTransporter();
  }

  static async getOtpDeliveryStatus() {
    const transporter = getTransporter();
    if (!transporter) return { available: false, status: 'not_configured' };

    if (deliveryStatusCache && Date.now() - deliveryStatusCheckedAt < DELIVERY_STATUS_CACHE_MS) {
      return deliveryStatusCache;
    }

    try {
      await transporter.verify();
      deliveryStatusCache = { available: true, status: 'ready' };
    } catch (error) {
      console.warn('OTP email transport verification failed.', {
        code: error.code || 'SMTP_VERIFY_FAILED',
      });
      deliveryStatusCache = { available: false, status: 'unavailable' };
    }
    deliveryStatusCheckedAt = Date.now();
    return deliveryStatusCache;
  }

  /**
   * Send 6-digit verification OTP email to user
   * @param {Object} params
   * @param {string} params.to - Recipient email address
   * @param {string} params.fullName - Recipient display name
   * @param {string} params.otp - 6-digit numeric OTP
   * @param {string} [params.purpose='Email Authentication']
   * @returns {Promise<{success: boolean, mode: string, messageId?: string}>}
   */
  static async sendOtpEmail({ to, fullName, otp, purpose = 'Email Authentication' }) {
    const transporter = getTransporter();

    const subject = `Griha Saathi Security Code: ${otp}`;
    const nameDisplay = escapeHtml(fullName || 'Valued User');
    const purposeDisplay = escapeHtml(purpose);

    const textContent = `
Hello ${nameDisplay},

Your security verification code for Griha Saathi (${purpose}) is:

${otp}

This code is strictly confidential and will expire in 5 minutes.
If you did not request this verification code, please ignore this email or contact support.

Griha Saathi (गृह साथी) — Authentic Indian Rental Ecosystem
`;

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Griha Saathi Verification Code</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #F6F2E9;
      font-family: 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #1A202C;
    }
    .wrapper {
      width: 100%;
      background-color: #F6F2E9;
      padding: 40px 0;
    }
    .card {
      max-width: 520px;
      margin: 0 auto;
      background-color: #FFFFFF;
      border-radius: 12px;
      border: 1px solid #E2E8F0;
      overflow: hidden;
      box-shadow: 0 4px 16px rgba(16, 61, 50, 0.08);
    }
    .header {
      background-color: #103D32;
      padding: 32px 24px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      color: #FFFFFF;
      letter-spacing: 0.5px;
    }
    .header p {
      margin: 6px 0 0;
      font-size: 13px;
      color: #D4AF37;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      font-weight: 600;
    }
    .body {
      padding: 36px 32px;
    }
    .greeting {
      font-size: 18px;
      font-weight: 600;
      color: #103D32;
      margin-bottom: 12px;
    }
    .intro {
      font-size: 14px;
      line-height: 1.6;
      color: #4A5568;
      margin-bottom: 24px;
    }
    .otp-container {
      background-color: #F8FAF9;
      border: 2px dashed #103D32;
      border-radius: 8px;
      padding: 20px;
      text-align: center;
      margin: 24px 0;
    }
    .otp-code {
      font-size: 34px;
      font-weight: 800;
      letter-spacing: 8px;
      color: #103D32;
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      margin: 0;
    }
    .otp-expiry {
      margin-top: 8px;
      font-size: 12px;
      font-weight: 600;
      color: #9B2C2C;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .security-notice {
      background-color: #EDF2F7;
      border-left: 4px solid #103D32;
      padding: 12px 16px;
      border-radius: 4px;
      font-size: 12px;
      color: #4A5568;
      line-height: 1.5;
      margin-top: 24px;
    }
    .footer {
      background-color: #FAFBF9;
      padding: 20px 32px;
      border-top: 1px solid #E2E8F0;
      text-align: center;
      font-size: 11px;
      color: #718096;
      line-height: 1.5;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <h1>गृह साथी &bull; GRIHA SAATHI</h1>
        <p>Authentic Indian Rental Ecosystem</p>
      </div>
      <div class="body">
        <div class="greeting">Namaste, ${nameDisplay}</div>
        <div class="intro">
          You are verifying your account via <strong>${purposeDisplay}</strong>. Please use the 6-digit single-use code below to complete your authentication.
        </div>
        <div class="otp-container">
          <div class="otp-code">${otp}</div>
          <div class="otp-expiry">&bull; Valid for 5 minutes &bull;</div>
        </div>
        <div class="security-notice">
          <strong>Security Note:</strong> Never share this code with anyone, including Griha Saathi representatives. Griha Saathi will never ask for your OTP over phone, SMS or email.
        </div>
      </div>
      <div class="footer">
        &copy; ${new Date().getFullYear()} Griha Saathi. All rights reserved.<br>
        DPDP Act 2023 Compliant &bull; Verified Rental Intelligence
      </div>
    </div>
  </div>
</body>
</html>
`;

    if (transporter) {
      try {
        const info = await transporter.sendMail({
          from: config.email.fromEmail,
          to,
          subject,
          text: textContent,
          html: htmlContent,
        });

        console.info('[MAILER] Verification email dispatched.');
        return { success: true, mode: 'smtp', messageId: info.messageId };
      } catch {
        const error = new Error('Email delivery failed. Please try again later.');
        error.statusCode = 503;
        error.code = 'EMAIL_DELIVERY_FAILED';
        error.isOperational = true;
        throw error;
      }
    }

    const error = new Error('Email delivery is not configured on this server.');
    error.statusCode = 503;
    error.code = 'EMAIL_DELIVERY_UNAVAILABLE';
    error.isOperational = true;
    throw error;
  }

  static async sendPasswordResetEmail({ to, fullName, resetUrl }) {
    const transporter = getTransporter();
    if (!transporter) {
      const error = new Error('Email delivery is not configured on this server.');
      error.statusCode = 503;
      error.code = 'EMAIL_DELIVERY_UNAVAILABLE';
      error.isOperational = true;
      throw error;
    }

    const name = escapeHtml(fullName || 'Valued User');
    const link = escapeHtml(resetUrl);
    try {
      await transporter.sendMail({
        from: config.email.fromEmail,
        to,
        subject: 'Reset your Griha Saathi password',
        text: `Hello ${fullName || 'Valued User'},\n\nUse this secure link to reset your Griha Saathi password:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
        html: `<p>Hello ${name},</p><p>Use this secure link to reset your Griha Saathi password:</p><p><a href="${link}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
      });
      console.info('[MAILER] Password recovery email dispatched.');
      return { success: true };
    } catch {
      const error = new Error('Password recovery email could not be delivered.');
      error.statusCode = 503;
      error.code = 'EMAIL_DELIVERY_FAILED';
      error.isOperational = true;
      throw error;
    }
  }
}

export default MailerService;

