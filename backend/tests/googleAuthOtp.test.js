import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import AuthService from '../src/services/authService.js';
import MailerService from '../src/services/mailerService.js';
import config from '../src/config/env.js';
import { db, initDatabase } from '../src/db/database.js';

const sentEmails = [];
const originalSendOtpEmail = MailerService.sendOtpEmail;
const originalSendPasswordResetEmail = MailerService.sendPasswordResetEmail;
const originalIsConfigured = MailerService.isConfigured;
const originalGoogleClientFactory = AuthService.createGoogleOAuthClient;
const originalGoogleClientId = config.google.clientId;
const originalGoogleClientSecret = config.google.clientSecret;

MailerService.sendOtpEmail = async (message) => {
  sentEmails.push({ type: 'otp', ...message });
  return { success: true, mode: 'test' };
};
MailerService.sendPasswordResetEmail = async (message) => {
  sentEmails.push({ type: 'reset', ...message });
  return { success: true };
};
MailerService.isConfigured = () => true;

function uniqueEmail(prefix = 'auth') {
  return `${prefix}.${uuidv4()}@example.test`;
}

function hash(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

async function createOtp(options) {
  const session = await AuthService.createOtpSession(options);
  const email = sentEmails[sentEmails.length - 1];
  assert.equal(email.type, 'otp');
  return { ...session, otp: email.otp };
}

async function registerAndVerify({ email = uniqueEmail(), role = 'RENTER' } = {}) {
  const registration = await AuthService.register({
    email,
    password: 'TestPassword@123',
    confirmPassword: 'TestPassword@123',
    fullName: 'Test Account',
    phone: '+91 9876543210',
    role,
    termsAccepted: true,
  });
  const otp = sentEmails[sentEmails.length - 1].otp;
  const result = await AuthService.verifyGoogleOtp({
    sessionToken: registration.sessionToken,
    otp,
  });
  return { registration, result, email };
}

test('authentication security flows', async (t) => {
  initDatabase();
  t.after(() => {
    MailerService.sendOtpEmail = originalSendOtpEmail;
    MailerService.sendPasswordResetEmail = originalSendPasswordResetEmail;
    MailerService.isConfigured = originalIsConfigured;
    AuthService.createGoogleOAuthClient = originalGoogleClientFactory;
    config.google.clientId = originalGoogleClientId;
    config.google.clientSecret = originalGoogleClientSecret;
  });

  await t.test('OAuth authorization uses one-time state, PKCE, nonce, role and consent', () => {
    config.google.clientId = 'test-client-id.apps.googleusercontent.com';
    config.google.clientSecret = 'test-client-secret';
    const auth = AuthService.getGoogleAuthUrl('LANDLORD', { intent: 'register', termsAccepted: true });
    const url = new URL(auth.url);
    const state = url.searchParams.get('state');
    const stored = db.prepare('SELECT * FROM oauth_transactions WHERE state_hash = ?').get(hash(state));

    assert.equal(url.origin, 'https://accounts.google.com');
    assert.equal(url.searchParams.get('code_challenge_method'), 'S256');
    assert.ok(url.searchParams.get('code_challenge'));
    assert.notEqual(url.searchParams.get('code_challenge'), stored.code_verifier);
    assert.equal(url.searchParams.get('nonce'), stored.nonce);

    const verified = AuthService.verifyGoogleState(state);
    assert.equal(verified.role, 'LANDLORD');
    assert.equal(verified.intent, 'register');
    assert.equal(verified.termsAccepted, true);
    assert.equal(verified.codeVerifier, stored.code_verifier);
    assert.throws(() => AuthService.verifyGoogleState(state), { code: 'INVALID_OAUTH_STATE' });
  });

  await t.test('OAuth state expires and cannot be tampered with', () => {
    const state = AuthService.generateGoogleState('RENTER');
    db.prepare('UPDATE oauth_transactions SET expires_at = ? WHERE state_hash = ?')
      .run(new Date(Date.now() - 1000).toISOString(), hash(state));
    assert.throws(() => AuthService.verifyGoogleState(state), { code: 'INVALID_OAUTH_STATE' });
    assert.throws(() => AuthService.verifyGoogleState(`${state}tampered`), { code: 'INVALID_OAUTH_STATE' });
  });

  await t.test('Google callback verifies the ID token and matching OIDC nonce', async () => {
    const auth = AuthService.getGoogleAuthUrl('RENTER', { intent: 'register', termsAccepted: true });
    const state = new URL(auth.url).searchParams.get('state');
    const transaction = db.prepare('SELECT nonce, code_verifier FROM oauth_transactions WHERE state_hash = ?')
      .get(hash(state));

    AuthService.createGoogleOAuthClient = () => ({
      getToken: async ({ code, codeVerifier }) => {
        assert.equal(code, 'one-time-code');
        assert.equal(codeVerifier, transaction.code_verifier);
        return { tokens: { id_token: 'verified-id-token' } };
      },
      verifyIdToken: async ({ idToken, audience }) => {
        assert.equal(idToken, 'verified-id-token');
        assert.equal(audience, config.google.clientId);
        return {
          getPayload: () => ({
            iss: 'https://accounts.google.com',
            aud: config.google.clientId,
            exp: Math.floor(Date.now() / 1000) + 300,
            nonce: transaction.nonce,
            sub: `google-${uuidv4()}`,
            email: uniqueEmail('google'),
            email_verified: true,
            name: 'Verified Google User',
          }),
        };
      },
    });

    const session = await AuthService.handleGoogleCallback({ code: 'one-time-code', state });
    assert.ok(session.sessionToken);
    assert.equal(Object.prototype.hasOwnProperty.call(session, 'devOtp'), false);
    assert.ok(sentEmails[sentEmails.length - 1].otp);
  });

  await t.test('Google callback rejects mismatched OIDC nonce and audience claims', async () => {
    for (const invalidClaim of ['nonce', 'audience']) {
      const auth = AuthService.getGoogleAuthUrl('RENTER', { intent: 'register', termsAccepted: true });
      const state = new URL(auth.url).searchParams.get('state');
      const transaction = db.prepare('SELECT nonce FROM oauth_transactions WHERE state_hash = ?').get(hash(state));
      const validAudience = config.google.clientId;

      AuthService.createGoogleOAuthClient = () => ({
        getToken: async () => ({ tokens: { id_token: 'invalid-claims-token' } }),
        verifyIdToken: async () => ({
          getPayload: () => ({
            iss: 'https://accounts.google.com',
            aud: invalidClaim === 'audience' ? 'wrong-client-id' : validAudience,
            exp: Math.floor(Date.now() / 1000) + 300,
            nonce: invalidClaim === 'nonce' ? 'wrong-nonce' : transaction.nonce,
            sub: `google-${uuidv4()}`,
            email: uniqueEmail('invalid-claims'),
            email_verified: true,
          }),
        }),
      });

      await assert.rejects(
        AuthService.handleGoogleCallback({ code: 'one-time-code', state }),
        { code: 'GOOGLE_ID_TOKEN_INVALID' }
      );
    }
  });

  await t.test('OTP is hashed at rest, omitted from results, expires and limits attempts', async () => {
    const session = await createOtp({
      email: uniqueEmail('otp'),
      fullName: 'OTP Test',
      role: 'RENTER',
      googleId: `google-${uuidv4()}`,
      additionalMetadata: { termsAccepted: true },
    });
    const stored = db.prepare('SELECT * FROM email_otps WHERE session_token = ?').get(hash(session.sessionToken));
    assert.ok(stored);
    assert.notEqual(stored.otp_hash, session.otp);
    assert.equal(await bcrypt.compare(session.otp, stored.otp_hash), true);
    assert.equal(Object.prototype.hasOwnProperty.call(session, 'devOtp'), false);

    await assert.rejects(
      AuthService.verifyGoogleOtp({ sessionToken: session.sessionToken, otp: '000000' }),
      { code: 'INVALID_OTP' }
    );
    assert.equal(db.prepare('SELECT attempts_left FROM email_otps WHERE id = ?').get(stored.id).attempts_left, 4);

    db.prepare('UPDATE email_otps SET expires_at = ? WHERE id = ?')
      .run(new Date(Date.now() - 1000).toISOString(), stored.id);
    await assert.rejects(
      AuthService.verifyGoogleOtp({ sessionToken: session.sessionToken, otp: session.otp }),
      { code: 'OTP_EXPIRED' }
    );
  });

  await t.test('email registration activates only after OTP and creates a persisted session', async () => {
    const email = uniqueEmail('register');
    const registration = await AuthService.register({
      email,
      password: 'TestPassword@123',
      confirmPassword: 'TestPassword@123',
      fullName: 'New Renter',
      phone: '+91 9876543210',
      role: 'RENTER',
      termsAccepted: true,
    });
    assert.equal(registration.requiresEmailVerification, true);
    assert.equal(registration.accessToken, undefined);
    assert.equal(db.prepare('SELECT id FROM users WHERE email = ?').get(email), undefined);

    const otp = sentEmails[sentEmails.length - 1].otp;
    const result = await AuthService.verifyGoogleOtp({
      sessionToken: registration.sessionToken,
      otp,
      sessionInfo: { ipAddress: '192.0.2.147', userAgent: 'Test Browser' },
    });
    assert.equal(result.user.email, email);
    assert.equal(result.user.isEmailVerified, true);
    assert.ok(result.sessionId);
    assert.ok(result.accessToken);
    assert.ok(result.refreshToken);

    const user = db.prepare('SELECT is_email_verified FROM users WHERE email = ?').get(email);
    assert.equal(user.is_email_verified, 1);
    const session = db.prepare('SELECT * FROM auth_sessions WHERE id = ?').get(result.sessionId);
    assert.equal(session.ip_prefix, '192.0.2.0');
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM auth_refresh_tokens WHERE session_id = ?').get(result.sessionId).count, 1);
  });

  await t.test('registration requires consent and OTP metadata cannot grant administrator access', async () => {
    await assert.rejects(
      AuthService.register({
        email: uniqueEmail('no-consent'),
        password: 'TestPassword@123',
        fullName: 'No Consent',
        role: 'RENTER',
        termsAccepted: false,
      }),
      { code: 'TERMS_NOT_ACCEPTED' }
    );

    const session = await createOtp({
      email: uniqueEmail('role-override'),
      fullName: 'Role Override Test',
      role: 'RENTER',
      googleId: `google-${uuidv4()}`,
      additionalMetadata: { termsAccepted: true, role: 'ADMIN' },
    });
    const result = await AuthService.verifyGoogleOtp({
      sessionToken: session.sessionToken,
      otp: session.otp,
    });
    assert.equal(result.user.activeRole, 'RENTER');
    assert.deepEqual(result.user.roles, ['RENTER']);
  });

  await t.test('Google account linking rejects mismatched provider identities and preserves role boundaries', async () => {
    const { result: existing } = await registerAndVerify();
    const googleId = `google-link-${uuidv4()}`;
    const linkedSession = await createOtp({
      email: existing.user.email,
      fullName: 'Updated Google Name',
      role: 'LANDLORD',
      googleId,
      additionalMetadata: { termsAccepted: true },
    });
    const linked = await AuthService.verifyGoogleOtp({
      sessionToken: linkedSession.sessionToken,
      otp: linkedSession.otp,
    });
    assert.equal(linked.user.id, existing.user.id);
    assert.ok(linked.user.roles.includes('LANDLORD'));
    assert.equal(db.prepare('SELECT google_id FROM users WHERE id = ?').get(existing.user.id).google_id, googleId);

    const other = await createOtp({
      email: uniqueEmail('other'),
      fullName: 'Different Account',
      role: 'RENTER',
      googleId,
      additionalMetadata: { termsAccepted: true },
    });
    await assert.rejects(
      AuthService.verifyGoogleOtp({ sessionToken: other.sessionToken, otp: other.otp }),
      { code: 'GOOGLE_ACCOUNT_ALREADY_LINKED' }
    );
    assert.throws(() => AuthService.switchRole(existing.user.id, 'ADMIN'), { code: 'ROLE_NOT_ASSIGNED' });
  });

  await t.test('refresh tokens rotate once and replay revokes the owning session', async () => {
    const { result } = await registerAndVerify();
    const originalRefresh = result.refreshToken;
    const rotated = await AuthService.refreshToken(originalRefresh);
    assert.notEqual(rotated.refreshToken, originalRefresh);
    assert.equal(rotated.sessionId, result.sessionId);

    await assert.rejects(
      AuthService.refreshToken(originalRefresh),
      { code: 'REFRESH_TOKEN_REUSED' }
    );
    const session = db.prepare('SELECT revoked_at FROM auth_sessions WHERE id = ?').get(result.sessionId);
    assert.ok(session.revoked_at);
  });

  await t.test('session listing and revocation are scoped to the owning account', async () => {
    const first = await registerAndVerify();
    const second = await registerAndVerify();
    assert.equal(AuthService.getSessions(first.result.user.id, first.result.sessionId).length, 1);
    assert.equal(AuthService.getSessions(second.result.user.id, second.result.sessionId).length, 1);
    assert.throws(
      () => AuthService.revokeSession(first.result.user.id, second.result.sessionId),
      { code: 'SESSION_NOT_FOUND' }
    );
    AuthService.revokeSession(first.result.user.id, first.result.sessionId);
    assert.equal(AuthService.getSessions(first.result.user.id, first.result.sessionId).length, 0);
    assert.ok(AuthService.getActivity(first.result.user.id).some((event) => event.eventType === 'SESSION_REVOKED'));
  });

  await t.test('password recovery stores only a hash and revokes existing sessions', async () => {
    const account = await registerAndVerify();
    const login = await AuthService.login({ email: account.email, password: 'TestPassword@123' });
    const response = await AuthService.forgotPassword(account.email);
    assert.equal(response.resetToken, undefined);
    assert.equal(response.email, undefined);

    const resetMessage = sentEmails[sentEmails.length - 1];
    assert.equal(resetMessage.type, 'reset');
    const url = new URL(resetMessage.resetUrl);
    const token = new URLSearchParams(url.hash.slice(1)).get('resetToken');
    const stored = db.prepare('SELECT reset_password_token FROM users WHERE id = ?').get(account.result.user.id);
    assert.equal(stored.reset_password_token, hash(token));
    assert.notEqual(stored.reset_password_token, token);

    await AuthService.resetPassword({ token, newPassword: 'ChangedPassword@123' });
    assert.ok(db.prepare('SELECT revoked_at FROM auth_sessions WHERE id = ?').get(login.sessionId).revoked_at);
    await assert.rejects(
      AuthService.resetPassword({ token, newPassword: 'ChangedPassword@123' }),
      { code: 'INVALID_RESET_TOKEN' }
    );
  });

  await t.test('OTP resend enforces cooldown and does not expose a new code', async () => {
    const session = await createOtp({
      email: uniqueEmail('resend'),
      fullName: 'Resend Test',
      role: 'RENTER',
      additionalMetadata: { termsAccepted: true },
    });
    await assert.rejects(
      AuthService.resendGoogleOtp({ sessionToken: session.sessionToken }),
      { code: 'OTP_RESEND_COOLDOWN' }
    );

    db.prepare('UPDATE email_otps SET last_sent_at = ?, resend_count = 0 WHERE session_token = ?')
      .run(new Date(Date.now() - 65 * 1000).toISOString(), hash(session.sessionToken));
    const sentCount = sentEmails.length;
    const concurrentResends = await Promise.allSettled([
      AuthService.resendGoogleOtp({ sessionToken: session.sessionToken }),
      AuthService.resendGoogleOtp({ sessionToken: session.sessionToken }),
    ]);
    assert.equal(concurrentResends.filter((result) => result.status === 'fulfilled').length, 1);
    assert.equal(concurrentResends.filter((result) => result.status === 'rejected')[0].reason.code, 'OTP_RESEND_COOLDOWN');
    assert.equal(sentEmails.length, sentCount + 1);
    assert.equal(concurrentResends.find((result) => result.status === 'fulfilled').value.devOtp, undefined);
    assert.equal(sentEmails[sentEmails.length - 1].otp === session.otp, false);
    const verified = await AuthService.verifyGoogleOtp({
      sessionToken: session.sessionToken,
      otp: sentEmails[sentEmails.length - 1].otp,
    });
    assert.equal(verified.user.email, session.email);
  });
});
