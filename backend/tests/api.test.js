import test from 'node:test';
import assert from 'node:assert';
import crypto from 'node:crypto';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { db, initDatabase } from '../src/db/database.js';
import { seedDatabase } from '../src/db/seed.js';
import AuthService from '../src/services/authService.js';
import MailerService from '../src/services/mailerService.js';

test('Griha Saathi Backend Suite', async (t) => {
  initDatabase();
  await seedDatabase();
  const app = createApp();
  let registeredAccount;

  await t.test('GET /health returns healthy status', async () => {
    const res = await request(app).get('/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'healthy');
  });

  await t.test('GET /api/v1/regions returns launch states and structured cities', async () => {
    const res = await request(app).get('/api/v1/regions');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(Array.isArray(res.body.data), true);
    assert.strictEqual(res.body.data.length, 5); // Delhi, Haryana, Punjab, HP, J&K
    const delhi = res.body.data.find(r => r.code === 'DL');
    assert.ok(delhi);
    assert.ok(delhi.policePortalUrl);
  });

  await t.test('GET /api/v1/properties/search returns seeded listings with pagination', async () => {
    const res = await request(app).get('/api/v1/properties/search');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.length > 0);
    assert.ok(res.body.pagination);
    assert.strictEqual(typeof res.body.data[0].monthlyRentRupees, 'number');
  });

  await t.test('registration requires matching passwords and a valid mobile number', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: `invalid-${crypto.randomUUID()}@example.test`,
        password: 'TestPassword@123',
        confirmPassword: 'DifferentPassword@123',
        fullName: 'Invalid Registration',
        phone: '12345',
        role: 'RENTER',
        termsAccepted: true,
      });
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.error.code, 'VALIDATION_ERROR');
    assert.ok(res.body.error.details.some((issue) => issue.field === 'confirmPassword'));
    assert.ok(res.body.error.details.some((issue) => issue.field === 'phone'));
  });

  await t.test('registration fails explicitly when email delivery is not configured', async (t) => {
    if (MailerService.isConfigured()) {
      t.skip('SMTP is configured; this test only covers the missing-provider case.');
      return;
    }

    const email = `no-smtp-${crypto.randomUUID()}@example.test`;
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email,
        password: 'TestPassword@123',
        confirmPassword: 'TestPassword@123',
        fullName: 'SMTP Missing Test',
        phone: '+91 9876543210',
        role: 'RENTER',
        termsAccepted: true,
      });
    assert.strictEqual(res.status, 503);
    assert.strictEqual(res.body.error.code, 'EMAIL_DELIVERY_UNAVAILABLE');
    assert.strictEqual(db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(email.toLowerCase()), undefined);
  });

  await t.test('registration creates an account only after email OTP verification', async () => {
    const originalSendOtpEmail = MailerService.sendOtpEmail;
    let otp;
    MailerService.sendOtpEmail = async (message) => {
      otp = message.otp;
      return { success: true, mode: 'test' };
    };
    const email = `registered-${crypto.randomUUID()}@example.test`;
    const password = 'TestPassword@123';
    try {
      const registration = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email,
          password,
          confirmPassword: password,
          fullName: 'Verified Renter',
          phone: '+91 9876543210',
          role: 'RENTER',
          termsAccepted: true,
        });

      assert.strictEqual(registration.status, 202);
      assert.strictEqual(registration.body.data.requiresEmailVerification, true);
      assert.strictEqual(registration.body.data.sessionToken, undefined);
      assert.strictEqual(registration.body.data.accessToken, undefined);
      assert.strictEqual(db.prepare('SELECT id FROM users WHERE email = ?').get(email), undefined);
      const otpCookie = registration.headers['set-cookie'].find((cookie) => cookie.startsWith('otp_session='));
      assert.ok(otpCookie && /HttpOnly/i.test(otpCookie));

      const verification = await request(app)
        .post('/api/v1/auth/email/verify-otp')
        .set('Cookie', otpCookie.split(';')[0])
        .send({ otp });

      assert.strictEqual(verification.status, 200);
      assert.strictEqual(verification.body.data.user.email, email);
      assert.strictEqual(verification.body.data.accessToken, undefined);
      assert.strictEqual(verification.body.data.refreshToken, undefined);
      assert.ok(verification.headers['set-cookie'].some((cookie) => cookie.startsWith('access_token=') && /HttpOnly/i.test(cookie)));
      assert.ok(verification.headers['set-cookie'].some((cookie) => cookie.startsWith('refresh_token=') && /HttpOnly/i.test(cookie)));

      const user = db.prepare('SELECT password_hash, phone_number, is_email_verified FROM users WHERE email = ?').get(email);
      assert.match(user.password_hash, /^\$2[aby]\$12\$/);
      assert.notStrictEqual(user.password_hash, password);
      assert.strictEqual(user.phone_number, '+91 9876543210');
      assert.strictEqual(user.is_email_verified, 1);

      registeredAccount = { email, password };
      const cookieHeader = verification.headers['set-cookie'].map((cookie) => cookie.split(';')[0]).join('; ');
      const me = await request(app).get('/api/v1/auth/me').set('Cookie', cookieHeader);
      assert.strictEqual(me.status, 200);
      assert.strictEqual(me.body.data.email, email);

      const sessions = await request(app).get('/api/v1/auth/sessions').set('Cookie', cookieHeader);
      assert.strictEqual(sessions.status, 200);
      assert.strictEqual(sessions.body.data.length, 1);
      assert.strictEqual(sessions.body.data[0].current, 1);
    } finally {
      MailerService.sendOtpEmail = originalSendOtpEmail;
    }
  });

  await t.test('duplicate registration does not change or authenticate the existing account', async () => {
    const originalSendOtpEmail = MailerService.sendOtpEmail;
    let otp;
    MailerService.sendOtpEmail = async (message) => {
      otp = message.otp;
      return { success: true, mode: 'test' };
    };
    try {
      const existing = db.prepare('SELECT id, password_hash FROM users WHERE email = ?').get(registeredAccount.email);
      const registration = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: registeredAccount.email.toUpperCase(),
          password: 'DifferentPassword@123',
          confirmPassword: 'DifferentPassword@123',
          fullName: 'Replacement Name',
          phone: '+91 9876543211',
          role: 'LANDLORD',
          termsAccepted: true,
        });
      assert.strictEqual(registration.status, 202);
      assert.strictEqual(registration.body.data.requiresEmailVerification, true);

      const otpCookie = registration.headers['set-cookie'].find((cookie) => cookie.startsWith('otp_session='));
      const verification = await request(app)
        .post('/api/v1/auth/email/verify-otp')
        .set('Cookie', otpCookie.split(';')[0])
        .send({ otp });
      assert.strictEqual(verification.status, 200);
      assert.strictEqual(verification.body.data.registrationExists, true);
      assert.strictEqual(verification.body.data.user, undefined);
      assert.strictEqual(verification.headers['set-cookie'].some((cookie) => cookie.startsWith('access_token=')), false);

      const unchanged = db.prepare('SELECT id, password_hash, full_name, phone_number, active_role FROM users WHERE email = ?')
        .get(registeredAccount.email);
      assert.strictEqual(unchanged.id, existing.id);
      assert.strictEqual(unchanged.password_hash, existing.password_hash);
      assert.strictEqual(unchanged.full_name, 'Verified Renter');
      assert.strictEqual(unchanged.phone_number, '+91 9876543210');
      assert.strictEqual(unchanged.active_role, 'RENTER');
    } finally {
      MailerService.sendOtpEmail = originalSendOtpEmail;
    }
  });

  await t.test('POST /api/v1/auth/login authenticates a verified email account', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send(registeredAccount);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.accessToken, undefined);
    assert.strictEqual(res.body.data.refreshToken, undefined);
    assert.ok(res.headers['set-cookie'].some((cookie) => cookie.startsWith('access_token=') && /httponly/i.test(cookie)));
    assert.ok(res.headers['set-cookie'].some((cookie) => cookie.startsWith('refresh_token=') && /httponly/i.test(cookie)));
    assert.strictEqual(res.body.data.user.email, registeredAccount.email);
    const cookieHeader = res.headers['set-cookie'].map((cookie) => cookie.split(';')[0]).join('; ');
    const logout = await request(app).post('/api/v1/auth/logout').set('Cookie', cookieHeader);
    assert.strictEqual(logout.status, 200);
    const me = await request(app).get('/api/v1/auth/me').set('Cookie', cookieHeader);
    assert.strictEqual(me.status, 401);
  });

  await t.test('POST /api/v1/auth/login rejects invalid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: registeredAccount.email,
        password: 'WrongPassword123!',
      });
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.error.code, 'INVALID_CREDENTIALS');

    const seededDemo = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'landlord.sharma@grihasaathi.in', password: 'GrihaSaathi@2026' });
    assert.strictEqual(seededDemo.status, 401);
    assert.strictEqual(seededDemo.body.error.code, 'INVALID_CREDENTIALS');
    const seededAccount = db.prepare('SELECT password_hash, is_email_verified, is_active FROM users WHERE id = ?')
      .get('usr-landlord-delhi');
    assert.strictEqual(seededAccount.password_hash, null);
    assert.strictEqual(seededAccount.is_email_verified, 0);
    assert.strictEqual(seededAccount.is_active, 0);

    const unknownAccount = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: `unknown-${crypto.randomUUID()}@example.test`, password: 'WrongPassword123!' });
    assert.strictEqual(unknownAccount.status, 401);
    assert.strictEqual(unknownAccount.body.error.code, 'INVALID_CREDENTIALS');
  });

  await t.test('password recovery uses generic responses and revokes existing sessions', async () => {
    const originalIsConfigured = MailerService.isConfigured;
    const originalSendPasswordResetEmail = MailerService.sendPasswordResetEmail;
    let resetUrl;
    MailerService.isConfigured = () => true;
    MailerService.sendPasswordResetEmail = async (message) => {
      resetUrl = message.resetUrl;
      return { success: true, mode: 'test' };
    };
    try {
      const known = await request(app)
        .post('/api/v1/auth/forgot-password')
        .send({ email: registeredAccount.email });
      const unknown = await request(app)
        .post('/api/v1/auth/forgot-password')
        .send({ email: `unknown-${crypto.randomUUID()}@example.test` });
      assert.strictEqual(known.status, 200);
      assert.strictEqual(unknown.status, 200);
      assert.strictEqual(known.body.data.message, unknown.body.data.message);

      const resetToken = new URLSearchParams(new URL(resetUrl).hash.slice(1)).get('resetToken');
      assert.ok(resetToken);
      const reset = await request(app)
        .post('/api/v1/auth/reset-password')
        .send({ token: resetToken, newPassword: 'UpdatedPassword@123' });
      assert.strictEqual(reset.status, 200);

      const oldPassword = await request(app).post('/api/v1/auth/login').send(registeredAccount);
      assert.strictEqual(oldPassword.status, 401);
      const newPassword = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: registeredAccount.email, password: 'UpdatedPassword@123' });
      assert.strictEqual(newPassword.status, 200);
    } finally {
      MailerService.isConfigured = originalIsConfigured;
      MailerService.sendPasswordResetEmail = originalSendPasswordResetEmail;
    }
  });

  await t.test('OTP resend extends the HttpOnly session cookie expiration', async () => {
    const originalSendOtpEmail = MailerService.sendOtpEmail;
    MailerService.sendOtpEmail = async () => ({ success: true, mode: 'test' });
    try {
      const session = await AuthService.createOtpSession({
        email: `otp-resend-${Date.now()}@example.test`,
        fullName: 'OTP Resend Test',
        role: 'RENTER',
        purpose: 'EMAIL_VERIFICATION',
      });
      const sessionHash = crypto.createHash('sha256').update(session.sessionToken).digest('hex');
      db.prepare('UPDATE email_otps SET last_sent_at = ? WHERE session_token = ?')
        .run(new Date(Date.now() - 65 * 1000).toISOString(), sessionHash);

      const res = await request(app)
        .post('/api/v1/auth/email/resend-otp')
        .set('Cookie', `otp_session=${session.sessionToken}`)
        .send({});

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.data.devOtp, undefined);
      const otpCookie = res.headers['set-cookie'].find((cookie) => cookie.startsWith('otp_session='));
      assert.ok(otpCookie);
      assert.match(otpCookie, /HttpOnly/i);
      assert.match(otpCookie, /SameSite=Strict/i);
      assert.match(otpCookie, /Max-Age=300/i);
    } finally {
      MailerService.sendOtpEmail = originalSendOtpEmail;
    }
  });
});

