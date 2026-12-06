import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { OAuth2Client } from 'google-auth-library';
import db from '../db/database.js';
import config from '../config/env.js';
import MailerService from './mailerService.js';

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const nowIso = () => new Date().toISOString();
const seededDemoAccountIds = new Set([
  'usr-admin-001',
  'usr-landlord-delhi',
  'usr-landlord-punjab',
  'usr-landlord-jk',
  'usr-landlord-haryana',
  'usr-landlord-hp',
  'usr-partner-syndicate',
  'usr-housing-board-nodal',
  'usr-renter-delhi',
  'usr-renter-chandigarh',
]);
let timingSafePasswordHashPromise;

function getTimingSafePasswordHash() {
  if (!timingSafePasswordHashPromise) {
    timingSafePasswordHashPromise = bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
  }
  return timingSafePasswordHashPromise;
}

function anonymizeIp(ipAddress) {
  if (!ipAddress) return null;
  const ip = String(ipAddress).replace(/^::ffff:/i, '');
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(ip)) {
    return `${ip.split('.').slice(0, 3).join('.')}.0`;
  }
  if (ip.includes(':')) return `${ip.split(':').slice(0, 4).join(':')}::`;
  return null;
}

function safeSessionInfo(sessionInfo = {}) {
  return {
    ipPrefix: anonymizeIp(sessionInfo.ipAddress),
    userAgent: sessionInfo.userAgent ? String(sessionInfo.userAgent).slice(0, 300) : null,
  };
}

function authError(message, statusCode, code) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  error.isOperational = true;
  return error;
}

export class AuthService {
  static async getPredefinedAccounts() {
    const accounts = db.prepare(`
      SELECT id, email, display_name, role, description
      FROM predefined_account_mappings
      WHERE selection_enabled = 1
      ORDER BY CASE role WHEN 'RENTER' THEN 0 ELSE 1 END, display_name
    `).all().map((account) => ({
      id: account.id,
      email: account.email,
      displayName: account.display_name,
      role: account.role,
      description: account.description,
    }));

    return {
      accounts,
      emailVerification: await MailerService.getOtpDeliveryStatus(),
    };
  }

  static async claimPredefinedAccount({ accountId, password, confirmPassword, phone, termsAccepted }) {
    const account = db.prepare(`
      SELECT id, email, display_name, role, claimed_user_id
      FROM predefined_account_mappings
      WHERE id = ? AND selection_enabled = 1
    `).get(accountId);

    if (!account) {
      throw authError('Choose an available Griha Saathi account profile.', 404, 'PREDEFINED_ACCOUNT_NOT_FOUND');
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(account.email.toLowerCase());
    if (account.claimed_user_id || existingUser) {
      throw authError(
        'This email is already associated with an account. Sign in or reset its password; no account details were changed.',
        409,
        'PREDEFINED_ACCOUNT_CONFLICT'
      );
    }

    return this.register({
      email: account.email,
      password,
      confirmPassword,
      fullName: account.display_name,
      phone,
      role: account.role,
      termsAccepted,
    });
  }

  static recordAuthActivity({ userId = null, eventType, success, sessionInfo, details = {} }) {
    const client = safeSessionInfo(sessionInfo);
    db.prepare(`
      INSERT INTO auth_activity (id, user_id, event_type, success, ip_prefix, user_agent, details, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      uuidv4(),
      userId,
      eventType,
      success ? 1 : 0,
      client.ipPrefix,
      client.userAgent,
      JSON.stringify(details),
      nowIso()
    );
  }

  static generateTokens(user, sessionInfo = {}) {
    const sessionId = uuidv4();
    const createdAt = nowIso();
    const refreshToken = jwt.sign(
      { id: user.id, sid: sessionId, jti: uuidv4() },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiresIn }
    );
    const refreshPayload = jwt.decode(refreshToken);
    const expiresAt = new Date(refreshPayload.exp * 1000).toISOString();
    const accessToken = jwt.sign(
      { id: user.id, sid: sessionId, email: user.email },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
    const client = safeSessionInfo(sessionInfo);

    db.transaction(() => {
      db.prepare(`
        INSERT INTO auth_sessions (id, user_id, created_at, expires_at, last_used_at, ip_prefix, user_agent)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(sessionId, user.id, createdAt, expiresAt, createdAt, client.ipPrefix, client.userAgent);
      db.prepare(`
        INSERT INTO auth_refresh_tokens (id, session_id, token_hash, expires_at, created_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(uuidv4(), sessionId, hashToken(refreshToken), expiresAt, createdAt);
    })();

    return { accessToken, refreshToken, sessionId };
  }

  static async register({ email, password, confirmPassword, fullName, phone, role, termsAccepted }) {
    if (termsAccepted !== true) {
      throw authError('Accept the Terms of Service before creating an account.', 400, 'TERMS_NOT_ACCEPTED');
    }

    if (password !== confirmPassword) {
      throw authError('Passwords do not match.', 400, 'PASSWORD_MISMATCH');
    }
    if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
      throw authError('Password must be at least 8 characters and no more than 72 bytes.', 400, 'INVALID_PASSWORD');
    }
    const cleanPhone = String(phone || '').trim();
    if (!/^(?:\+?91)?[6-9]\d{9}$/.test(cleanPhone.replace(/[\s()-]/g, ''))) {
      throw authError('Enter a valid Indian mobile number.', 400, 'INVALID_PHONE');
    }

    const cleanEmail = String(email || '').toLowerCase().trim();
    const existing = db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(cleanEmail);
    const predefinedMapping = db.prepare(`
      SELECT display_name, role
      FROM predefined_account_mappings
      WHERE lower(email) = ?
    `).get(cleanEmail);
    const passwordHash = await bcrypt.hash(password, 12);
    const otpSession = await this.createOtpSession({
      email: cleanEmail,
      fullName: predefinedMapping?.display_name || fullName,
      role: predefinedMapping?.role || role || 'RENTER',
      purpose: 'EMAIL_REGISTRATION',
      additionalMetadata: existing
        ? { registrationAlreadyExists: true, termsAccepted: true }
        : { passwordHash, phone: cleanPhone, termsAccepted: true },
    });

    return {
      requiresEmailVerification: true,
      email: otpSession.email,
      expiresAt: otpSession.expiresAt,
      sessionToken: otpSession.sessionToken,
    };
  }

  static async login({ email, identifier, password, sessionInfo }) {
    const cleanIdentifier = String(identifier || email || '').toLowerCase().trim();
    const dummyPasswordHash = await getTimingSafePasswordHash();
    const matchingUsers = db.prepare(`
      SELECT * FROM users WHERE lower(email) = ?
      UNION
      SELECT users.* FROM users
      JOIN predefined_account_mappings mappings ON mappings.claimed_user_id = users.id
      WHERE lower(mappings.login_identifier) = ?
    `).all(cleanIdentifier, cleanIdentifier);
    const user = matchingUsers.length === 1 ? matchingUsers[0] : null;
    const invalidCredentials = () => authError('Invalid email, username or password.', 401, 'INVALID_CREDENTIALS');
    const unavailable = !user
      || !user.password_hash
      || !user.is_active
      || user.is_suspended
      || seededDemoAccountIds.has(user.id);
    const passwordHash = unavailable ? dummyPasswordHash : user.password_hash;
    const match = await bcrypt.compare(password, passwordHash);
    if (unavailable || !match) {
      this.recordAuthActivity({
        userId: user?.id || null,
        eventType: 'PASSWORD_LOGIN',
        success: false,
        sessionInfo,
      });
      throw invalidCredentials();
    }

    if (!user.is_email_verified) {
      const otpSession = await this.createOtpSession({
        email: user.email,
        fullName: user.full_name,
        purpose: 'EMAIL_VERIFICATION',
      });
      return {
        requiresEmailVerification: true,
        email: otpSession.email,
        expiresAt: otpSession.expiresAt,
        sessionToken: otpSession.sessionToken,
      };
    }

    const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(user.id).map((r) => r.role);
    const tokens = this.generateTokens(user, sessionInfo);
    this.recordAuthActivity({
      userId: user.id,
      eventType: 'PASSWORD_LOGIN',
      success: true,
      sessionInfo,
      details: { sessionId: tokens.sessionId },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        activeRole: user.active_role,
        roles,
      },
      ...tokens,
    };
  }

  static switchRole(userId, targetRole) {
    const user = db.prepare('SELECT id, email, full_name, active_role FROM users WHERE id = ?').get(userId);
    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      throw error;
    }

    const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(userId).map((r) => r.role);

    if (targetRole === 'ADMIN' && !roles.includes('ADMIN')) {
      throw authError('Administrator access cannot be assigned through role switching.', 403, 'ROLE_NOT_ASSIGNED');
    }

    if (!roles.includes(targetRole)) {
      throw authError('This role has not been assigned to your account.', 403, 'ROLE_NOT_ASSIGNED');
    }

    db.prepare('UPDATE users SET active_role = ?, updated_at = ? WHERE id = ?').run(targetRole, new Date().toISOString(), userId);
    user.active_role = targetRole;

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        activeRole: targetRole,
        roles,
      },
    };
  }

  static getMe(userId) {
    const user = db.prepare(`
      SELECT id, email, full_name, phone_number, is_phone_verified, is_email_verified,
             avatar_url, active_role, created_at
      FROM users WHERE id = ?
    `).get(userId);

    if (!user) return null;

    const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(userId).map(r => r.role);
    const renterProfile = db.prepare('SELECT * FROM renter_profiles WHERE user_id = ?').get(userId);
    const landlordProfile = db.prepare('SELECT * FROM landlord_profiles WHERE user_id = ?').get(userId);

    return {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      phoneNumber: user.phone_number,
      avatarUrl: user.avatar_url,
      activeRole: user.active_role,
      roles,
      renterProfile: renterProfile ? {
        ...renterProfile,
        preferredLocations: JSON.parse(renterProfile.preferred_locations || '[]'),
      } : null,
      landlordProfile,
      createdAt: user.created_at,
    };
  }

  static async forgotPassword(email) {
    if (!MailerService.isConfigured()) {
      throw authError('Password recovery email is not configured on this server.', 503, 'EMAIL_DELIVERY_UNAVAILABLE');
    }

    const user = db.prepare('SELECT id, email, full_name FROM users WHERE lower(email) = ?').get(email.toLowerCase().trim());
    if (user) {
      const resetToken = crypto.randomBytes(32).toString('base64url');
      const expiresAt = new Date(Date.now() + 20 * 60 * 1000).toISOString();
      db.prepare(`
        UPDATE users
        SET reset_password_token = ?, reset_password_expires_at = ?, updated_at = ?
        WHERE id = ?
      `).run(hashToken(resetToken), expiresAt, nowIso(), user.id);

      const resetUrl = new URL('/auth', config.frontendUrl);
      resetUrl.hash = `resetToken=${encodeURIComponent(resetToken)}`;
      try {
        await MailerService.sendPasswordResetEmail({
          to: user.email,
          fullName: user.full_name,
          resetUrl: resetUrl.toString(),
        });
      } catch (error) {
        db.prepare(`
          UPDATE users SET reset_password_token = NULL, reset_password_expires_at = NULL, updated_at = ?
          WHERE id = ? AND reset_password_token = ?
        `).run(nowIso(), user.id, hashToken(resetToken));
        throw error;
      }

      this.recordAuthActivity({
        userId: user.id,
        eventType: 'PASSWORD_RECOVERY_REQUEST',
        success: true,
      });
    }

    return {
      message: 'If an account exists for that email, password recovery instructions have been sent.',
    };
  }

  static async resetPassword({ token, newPassword }) {
    const user = db.prepare(`
      SELECT id, email, reset_password_expires_at
      FROM users
      WHERE reset_password_token = ? OR reset_password_token = ?
    `).get(hashToken(token), token);

    if (!user) {
      throw authError('Invalid or expired password reset link.', 400, 'INVALID_RESET_TOKEN');
    }

    if (new Date(user.reset_password_expires_at) < new Date()) {
      throw authError('Invalid or expired password reset link.', 400, 'INVALID_RESET_TOKEN');
    }

    if (typeof newPassword !== 'string' || newPassword.length < 8 || Buffer.byteLength(newPassword, 'utf8') > 72) {
      throw authError('Password must be at least 8 characters and no more than 72 bytes.', 400, 'INVALID_PASSWORD');
    }
    const passwordHash = await bcrypt.hash(newPassword, 12);
    const now = nowIso();
    db.transaction(() => {
      db.prepare(`
        UPDATE users
        SET password_hash = ?, reset_password_token = NULL, reset_password_expires_at = NULL, updated_at = ?
        WHERE id = ?
      `).run(passwordHash, now, user.id);
      db.prepare('UPDATE auth_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL').run(now, user.id);
      this.recordAuthActivity({ userId: user.id, eventType: 'PASSWORD_RESET', success: true });
    })();

    return {
      message: 'Your password has been successfully reset. Please sign in with your new password.',
    };
  }

  static async refreshToken(oldRefreshToken, sessionInfo = {}) {
    if (!oldRefreshToken) {
      throw authError('Refresh token is required.', 401, 'REFRESH_TOKEN_REQUIRED');
    }

    let decoded;
    try {
      decoded = jwt.verify(oldRefreshToken, config.jwt.refreshSecret);
    } catch {
      throw authError('Invalid or expired refresh token.', 401, 'INVALID_REFRESH_TOKEN');
    }

    const tokenHash = hashToken(oldRefreshToken);
    const storedToken = db.prepare(`
      SELECT t.session_id, t.consumed_at, s.user_id, s.revoked_at, s.expires_at
      FROM auth_refresh_tokens t
      JOIN auth_sessions s ON s.id = t.session_id
      WHERE t.token_hash = ?
    `).get(tokenHash);

    if (!storedToken || storedToken.session_id !== decoded.sid) {
      throw authError('Invalid or expired refresh token.', 401, 'INVALID_REFRESH_TOKEN');
    }

    if (storedToken.consumed_at) {
      const now = nowIso();
      db.prepare('UPDATE auth_sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL').run(now, storedToken.session_id);
      this.recordAuthActivity({
        userId: storedToken.user_id,
        eventType: 'REFRESH_TOKEN_REUSE',
        success: false,
        sessionInfo,
      });
      throw authError('This session has been revoked after a refresh-token reuse attempt.', 401, 'REFRESH_TOKEN_REUSED');
    }

    if (storedToken.revoked_at || new Date(storedToken.expires_at) <= new Date()) {
      throw authError('Invalid or expired refresh token.', 401, 'INVALID_REFRESH_TOKEN');
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(storedToken.user_id);
    if (!user || user.is_suspended || !user.is_active) {
      db.prepare('UPDATE auth_sessions SET revoked_at = ? WHERE id = ?').run(nowIso(), storedToken.session_id);
      throw authError('User not found or account unavailable.', 401, 'UNAUTHORIZED');
    }

    const nextRefreshToken = jwt.sign(
      { id: user.id, sid: storedToken.session_id, jti: uuidv4() },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiresIn }
    );
    const refreshPayload = jwt.decode(nextRefreshToken);
    const nextExpiresAt = new Date(refreshPayload.exp * 1000).toISOString();
    const nextHash = hashToken(nextRefreshToken);
    const now = nowIso();
    const client = safeSessionInfo(sessionInfo);
    const rotationResult = db.transaction(() => {
      const currentSession = db.prepare(`
        SELECT id FROM auth_sessions
        WHERE id = ? AND revoked_at IS NULL AND expires_at > ?
      `).get(storedToken.session_id, now);
      if (!currentSession) return 'SESSION_INVALID';

      const result = db.prepare(`
        UPDATE auth_refresh_tokens SET consumed_at = ?, replaced_by_hash = ?
        WHERE token_hash = ? AND consumed_at IS NULL
      `).run(now, nextHash, tokenHash);
      if (result.changes !== 1) return 'TOKEN_REUSED';

      db.prepare(`
        INSERT INTO auth_refresh_tokens (id, session_id, token_hash, expires_at, created_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(uuidv4(), storedToken.session_id, nextHash, nextExpiresAt, now);
      const sessionUpdate = db.prepare(`
        UPDATE auth_sessions SET expires_at = ?, last_used_at = ?, ip_prefix = COALESCE(?, ip_prefix),
          user_agent = COALESCE(?, user_agent)
        WHERE id = ? AND revoked_at IS NULL
      `).run(nextExpiresAt, now, client.ipPrefix, client.userAgent, storedToken.session_id);
      if (sessionUpdate.changes !== 1) {
        throw authError('Invalid or expired refresh token.', 401, 'INVALID_REFRESH_TOKEN');
      }
      return 'ROTATED';
    })();

    if (rotationResult === 'TOKEN_REUSED') {
      db.prepare('UPDATE auth_sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL').run(now, storedToken.session_id);
      this.recordAuthActivity({
        userId: storedToken.user_id,
        eventType: 'REFRESH_TOKEN_REUSE',
        success: false,
        sessionInfo,
      });
      throw authError('This session has been revoked after a refresh-token reuse attempt.', 401, 'REFRESH_TOKEN_REUSED');
    }
    if (rotationResult !== 'ROTATED') {
      throw authError('Invalid or expired refresh token.', 401, 'INVALID_REFRESH_TOKEN');
    }

    const accessToken = jwt.sign(
      { id: user.id, sid: storedToken.session_id, email: user.email },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
    const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(user.id).map((r) => r.role);
    this.recordAuthActivity({
      userId: user.id,
      eventType: 'TOKEN_REFRESH',
      success: true,
      sessionInfo,
      details: { sessionId: storedToken.session_id },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        activeRole: user.active_role,
        roles,
      },
      accessToken,
      refreshToken: nextRefreshToken,
      sessionId: storedToken.session_id,
    };
  }

  static logout({ accessToken, refreshToken }) {
    let decoded = null;
    for (const [token, secret] of [[refreshToken, config.jwt.refreshSecret], [accessToken, config.jwt.secret]]) {
      if (!token || decoded) continue;
      try {
        decoded = jwt.verify(token, secret, { ignoreExpiration: true });
      } catch {
        decoded = null;
      }
    }

    if (decoded?.sid) {
      const now = nowIso();
      const session = db.prepare('SELECT user_id FROM auth_sessions WHERE id = ?').get(decoded.sid);
      db.prepare('UPDATE auth_sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL').run(now, decoded.sid);
      if (session) this.recordAuthActivity({ userId: session.user_id, eventType: 'LOGOUT', success: true });
    }
  }

  static getSessions(userId, currentSessionId) {
    return db.prepare(`
      SELECT id, created_at AS createdAt, expires_at AS expiresAt, last_used_at AS lastUsedAt,
        ip_prefix AS ipPrefix, user_agent AS userAgent, id = ? AS current
      FROM auth_sessions
      WHERE user_id = ? AND revoked_at IS NULL AND expires_at > ?
      ORDER BY last_used_at DESC
    `).all(currentSessionId || '', userId, nowIso());
  }

  static revokeSession(userId, sessionId) {
    const session = db.prepare('SELECT id FROM auth_sessions WHERE id = ? AND user_id = ?').get(sessionId, userId);
    if (!session) throw authError('Session not found.', 404, 'SESSION_NOT_FOUND');
    const now = nowIso();
    db.prepare('UPDATE auth_sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL').run(now, sessionId);
    this.recordAuthActivity({ userId, eventType: 'SESSION_REVOKED', success: true, details: { sessionId } });
  }

  static getActivity(userId, limit = 50) {
    const safeLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 50, 1), 100);
    return db.prepare(`
      SELECT event_type AS eventType, success, ip_prefix AS ipPrefix, user_agent AS userAgent,
        details, created_at AS createdAt
      FROM auth_activity
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    `).all(userId, safeLimit).map((activity) => ({
      ...activity,
      success: !!activity.success,
      details: JSON.parse(activity.details || '{}'),
    }));
  }

  static verifyGoogleState(stateString) {
    try {
      if (typeof stateString !== 'string' || stateString.length < 32 || stateString.length > 256) {
        throw new Error('Invalid state.');
      }
      const stateHash = hashToken(stateString);
      const transaction = db.prepare('SELECT * FROM oauth_transactions WHERE state_hash = ?').get(stateHash);
      if (!transaction || transaction.consumed_at || new Date(transaction.expires_at) <= new Date()) {
        throw new Error('Expired or consumed state.');
      }

      const consumedAt = nowIso();
      const consume = db.prepare(`
        UPDATE oauth_transactions SET consumed_at = ?
        WHERE state_hash = ? AND consumed_at IS NULL AND expires_at > ?
      `).run(consumedAt, stateHash, consumedAt);
      if (consume.changes !== 1) throw new Error('State already consumed.');

      return {
        role: transaction.role,
        intent: transaction.intent,
        termsAccepted: !!transaction.terms_accepted,
        nonce: transaction.nonce,
        codeVerifier: transaction.code_verifier,
        createdAt: transaction.created_at,
      };
    } catch {
      throw authError('Invalid, expired, or already used OAuth state.', 400, 'INVALID_OAUTH_STATE');
    }
  }

  static generateGoogleState(role = 'RENTER', { intent = 'login', termsAccepted = false } = {}) {
    const state = crypto.randomBytes(32).toString('base64url');
    const nonce = crypto.randomBytes(32).toString('base64url');
    const codeVerifier = crypto.randomBytes(32).toString('base64url');
    const createdAt = nowIso();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    db.prepare('DELETE FROM oauth_transactions WHERE expires_at < ? OR consumed_at IS NOT NULL')
      .run(new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());
    db.prepare(`
      INSERT INTO oauth_transactions
        (state_hash, role, intent, terms_accepted, nonce, code_verifier, created_at, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      hashToken(state),
      ['LANDLORD', 'RENTER'].includes(role) ? role : 'RENTER',
      intent === 'register' ? 'register' : 'login',
      termsAccepted ? 1 : 0,
      nonce,
      codeVerifier,
      createdAt,
      expiresAt
    );
    return state;
  }

  static createGoogleOAuthClient() {
    return new OAuth2Client(config.google.clientId, config.google.clientSecret, config.google.callbackUrl);
  }

  static getGoogleAuthUrl(role = 'RENTER', { intent = 'login', termsAccepted = false } = {}) {
    if (!config.google.clientId || !config.google.clientSecret) {
      throw authError('Google OAuth is not configured on this server.', 503, 'GOOGLE_OAUTH_NOT_CONFIGURED');
    }

    if (intent === 'register' && !termsAccepted) {
      throw authError('Accept the Terms of Service before creating an account.', 400, 'TERMS_NOT_ACCEPTED');
    }

    const state = this.generateGoogleState(role, { intent, termsAccepted });
    const transaction = db.prepare('SELECT nonce, code_verifier FROM oauth_transactions WHERE state_hash = ?')
      .get(hashToken(state));
    const codeChallenge = crypto.createHash('sha256').update(transaction.code_verifier).digest('base64url');
    const params = new URLSearchParams({
      client_id: config.google.clientId,
      redirect_uri: config.google.callbackUrl,
      response_type: 'code',
      scope: 'openid profile email',
      state,
      nonce: transaction.nonce,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
      prompt: 'select_account',
    });

    return {
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
      callbackUrl: config.google.callbackUrl,
    };
  }

  static async handleGoogleCallback({ code, state }) {
    if (!code) {
      throw authError('Authorization code missing from Google callback.', 400, 'CODE_MISSING');
    }

    const statePayload = this.verifyGoogleState(state);

    if (!config.google.clientId || !config.google.clientSecret) {
      throw authError('Google OAuth credentials are not configured on this server.', 503, 'GOOGLE_OAUTH_NOT_CONFIGURED');
    }

    let profile;
    try {
      const client = this.createGoogleOAuthClient();
      const { tokens } = await client.getToken({
        code,
        codeVerifier: statePayload.codeVerifier,
      });
      if (!tokens.id_token) throw new Error('ID token missing.');

      const ticket = await client.verifyIdToken({
        idToken: tokens.id_token,
        audience: config.google.clientId,
      });
      profile = ticket.getPayload();
    } catch {
      throw authError('Google could not verify this sign-in. Please try again.', 401, 'GOOGLE_ID_TOKEN_INVALID');
    }

    const validIssuer = ['accounts.google.com', 'https://accounts.google.com'].includes(profile?.iss);
    const validAudience = profile?.aud === config.google.clientId;
    const validExpiry = Number(profile?.exp) * 1000 > Date.now();
    if (!validIssuer || !validAudience || !validExpiry || profile?.nonce !== statePayload.nonce) {
      throw authError('Google could not verify this sign-in. Please try again.', 401, 'GOOGLE_ID_TOKEN_INVALID');
    }

    if (!profile.sub || !profile.email || profile.email_verified !== true) {
      throw authError('A verified Google email address is required.', 403, 'EMAIL_NOT_VERIFIED_BY_GOOGLE');
    }

    const cleanEmail = profile.email.toLowerCase().trim();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (!existing && (statePayload.intent !== 'register' || !statePayload.termsAccepted)) {
      throw authError('Create an account first and accept the Terms of Service to continue with Google.', 403, 'GOOGLE_ACCOUNT_NOT_FOUND');
    }

    return await this.createOtpSession({
      email: cleanEmail,
      fullName: profile.name || cleanEmail.split('@')[0],
      avatarUrl: profile.picture || null,
      googleId: profile.sub,
      role: statePayload.role,
      purpose: 'Google Authentication',
      additionalMetadata: { termsAccepted: statePayload.termsAccepted },
    });
  }

  static async createOtpSession({
    email,
    fullName,
    avatarUrl,
    googleId,
    role,
    purpose = 'EMAIL_AUTHENTICATION',
    additionalMetadata = {},
  }) {
    const cleanEmail = email.toLowerCase().trim();
    const otp = crypto.randomInt(100000, 1000000).toString();
    const sessionToken = crypto.randomBytes(32).toString('base64url');
    const otpHash = await bcrypt.hash(otp, 10);
    const now = nowIso();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    const hourlyCutoff = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const recentOtpCount = db.prepare(`
      SELECT COUNT(*) AS count FROM email_otps
      WHERE email = ? AND purpose = ? AND created_at >= ?
    `).get(cleanEmail, purpose, hourlyCutoff).count;
    if (recentOtpCount >= 5) {
      throw authError('Too many verification requests. Please try again later.', 429, 'OTP_REQUEST_LIMIT');
    }
    db.prepare('DELETE FROM email_otps WHERE expires_at < ?').run(hourlyCutoff);

    const metadata = JSON.stringify({
      ...additionalMetadata,
      googleId: googleId || null,
      fullName: fullName || cleanEmail.split('@')[0],
      avatarUrl: avatarUrl || null,
      role: ['LANDLORD', 'RENTER'].includes(role) ? role : 'RENTER',
    });

    const otpId = uuidv4();
    db.transaction(() => {
      db.prepare(`
        UPDATE email_otps SET is_used = 1, updated_at = ?
        WHERE email = ? AND purpose = ? AND is_used = 0
      `).run(now, cleanEmail, purpose);
      db.prepare(`
        INSERT INTO email_otps (
          id, email, otp_hash, purpose, session_token, metadata,
          attempts_left, expires_at, last_sent_at, is_used, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
      `).run(otpId, cleanEmail, otpHash, purpose, hashToken(sessionToken), metadata, 5, expiresAt, now, now, now);
    })();

    try {
      await MailerService.sendOtpEmail({
        to: cleanEmail,
        fullName: fullName || cleanEmail.split('@')[0],
        otp,
        purpose,
      });
    } catch (error) {
      db.prepare('UPDATE email_otps SET is_used = 1, updated_at = ? WHERE id = ?').run(nowIso(), otpId);
      throw error;
    }

    return {
      sessionToken,
      email: cleanEmail,
      expiresAt,
    };
  }

  static async verifyEmailOtp({ sessionToken, otp, sessionInfo = {} }) {
    if (!sessionToken || !otp) {
      throw authError('Verification code is required.', 400, 'INVALID_INPUT');
    }

    const record = db.prepare('SELECT * FROM email_otps WHERE session_token = ? OR session_token = ?')
      .get(hashToken(sessionToken), sessionToken);

    if (!record || record.is_used) {
      throw authError('Invalid, expired, or already used verification session.', 400, 'INVALID_OTP_SESSION');
    }

    if (new Date(record.expires_at) < new Date()) {
      db.prepare('UPDATE email_otps SET is_used = 1, updated_at = ? WHERE id = ?').run(nowIso(), record.id);
      throw authError('Verification code has expired. Please request a new code.', 400, 'OTP_EXPIRED');
    }

    if (record.attempts_left <= 0) {
      db.prepare('UPDATE email_otps SET is_used = 1, updated_at = ? WHERE id = ?').run(nowIso(), record.id);
      throw authError('Maximum verification attempts exceeded. Please start again.', 400, 'MAX_ATTEMPTS_EXCEEDED');
    }

    const isValid = await bcrypt.compare(otp.trim(), record.otp_hash);
    if (!isValid) {
      const result = db.prepare(`
        UPDATE email_otps
        SET attempts_left = attempts_left - 1,
          is_used = CASE WHEN attempts_left <= 1 THEN 1 ELSE 0 END,
          updated_at = ?
        WHERE id = ? AND is_used = 0 AND attempts_left > 0
      `).run(nowIso(), record.id);
      const remainingAttempts = Math.max(0, record.attempts_left - 1);
      if (result.changes !== 1 || remainingAttempts === 0) {
        throw authError('Maximum verification attempts exceeded. Session invalidated.', 400, 'MAX_ATTEMPTS_EXCEEDED');
      }
      throw authError(
        `Incorrect verification code. ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining.`,
        400,
        'INVALID_OTP'
      );
    }

    let metadata;
    try {
      metadata = JSON.parse(record.metadata || '{}');
    } catch {
      db.prepare('UPDATE email_otps SET is_used = 1, updated_at = ? WHERE id = ?').run(nowIso(), record.id);
      throw authError('Verification session is invalid. Please start again.', 400, 'INVALID_OTP_SESSION');
    }

    const now = nowIso();
    const cleanEmail = record.email.toLowerCase();
    const assignedRole = metadata.role || 'RENTER';
    const fullName = metadata.fullName || cleanEmail.split('@')[0];
    const avatarUrl = metadata.avatarUrl || null;
    const googleId = metadata.googleId || null;

    let userId = null;
    let activityType = record.purpose === 'EMAIL_AUTHENTICATION' ? 'EMAIL_VERIFICATION' : 'GOOGLE_LOGIN';
    const consumeOtp = () => {
      const result = db.prepare(`
        UPDATE email_otps SET is_used = 1, metadata = '{}', updated_at = ?
        WHERE id = ? AND is_used = 0 AND attempts_left > 0 AND expires_at > ?
      `).run(now, record.id, now);
      if (result.changes !== 1) throw authError('Verification session is no longer valid.', 400, 'INVALID_OTP_SESSION');
    };

    if (record.purpose === 'EMAIL_REGISTRATION') {
      const registration = db.transaction(() => {
        const existingUser = db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(cleanEmail);
        if (existingUser) {
          consumeOtp();
          return { registrationExists: true, userId: existingUser.id };
        }
        const predefinedMapping = db.prepare(`
          SELECT id, display_name, role, claimed_user_id
          FROM predefined_account_mappings
          WHERE lower(email) = ?
        `).get(cleanEmail);
        if (predefinedMapping?.claimed_user_id) {
          throw authError('This predefined account has already been claimed.', 409, 'PREDEFINED_ACCOUNT_CLAIMED');
        }
        if (!metadata.termsAccepted || !metadata.passwordHash || !metadata.phone) {
          throw authError('The registration session is invalid. Please start again.', 400, 'INVALID_OTP_SESSION');
        }

        const accountName = predefinedMapping?.display_name || fullName;
        const accountRole = predefinedMapping?.role || assignedRole;
        const newUserId = uuidv4();
        consumeOtp();
        db.prepare(`
          INSERT INTO users (
            id, email, password_hash, full_name, phone_number, active_role, is_email_verified,
            terms_accepted_at, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
        `).run(
          newUserId, cleanEmail, metadata.passwordHash, accountName, metadata.phone || null,
          accountRole, now, now, now
        );
        db.prepare('INSERT INTO user_roles (id, user_id, role, assigned_at) VALUES (?, ?, ?, ?)')
          .run(uuidv4(), newUserId, accountRole, now);
        if (accountRole === 'LANDLORD') {
          db.prepare('INSERT INTO landlord_profiles (id, user_id, created_at, updated_at) VALUES (?, ?, ?, ?)')
            .run(uuidv4(), newUserId, now, now);
        } else {
          db.prepare('INSERT INTO renter_profiles (id, user_id, created_at, updated_at) VALUES (?, ?, ?, ?)')
            .run(uuidv4(), newUserId, now, now);
        }
        if (predefinedMapping) {
          const claim = db.prepare(`
            UPDATE predefined_account_mappings
            SET claimed_user_id = ?, updated_at = ?
            WHERE id = ? AND claimed_user_id IS NULL
          `).run(newUserId, now, predefinedMapping.id);
          if (claim.changes !== 1) {
            throw authError('This predefined account has already been claimed.', 409, 'PREDEFINED_ACCOUNT_CLAIMED');
          }
        }
        return { registrationExists: false, userId: newUserId };
      })();
      if (registration.registrationExists) {
        this.recordAuthActivity({
          userId: registration.userId,
          eventType: 'DUPLICATE_REGISTRATION_VERIFIED',
          success: true,
          sessionInfo,
        });
        return {
          registrationExists: true,
          message: 'An account already exists for this email. Please sign in or reset your password.',
        };
      }
      userId = registration.userId;
      activityType = 'EMAIL_REGISTRATION';
    } else if (record.purpose === 'EMAIL_VERIFICATION') {
      const existingUser = db.prepare('SELECT id, is_suspended, is_active FROM users WHERE lower(email) = ?').get(cleanEmail);
      if (!existingUser || existingUser.is_suspended || !existingUser.is_active) {
        throw authError('This account is currently unable to sign in.', 403, 'ACCOUNT_UNAVAILABLE');
      }
      db.transaction(() => {
        consumeOtp();
        db.prepare('UPDATE users SET is_email_verified = 1, updated_at = ? WHERE id = ?').run(now, existingUser.id);
      })();
      userId = existingUser.id;
      activityType = 'EMAIL_VERIFICATION';
    } else {
      const existingGoogleUser = googleId
        ? db.prepare('SELECT id, email FROM users WHERE google_id = ?').get(googleId)
        : null;
      if (existingGoogleUser && existingGoogleUser.email !== cleanEmail) {
        throw authError('This Google account is already linked to another account.', 409, 'GOOGLE_ACCOUNT_ALREADY_LINKED');
      }

      let existingUser = db.prepare('SELECT * FROM users WHERE lower(email) = ?').get(cleanEmail);
      if (existingUser?.is_suspended || existingUser?.is_active === 0) {
        throw authError('This account is currently unable to sign in.', 403, 'ACCOUNT_UNAVAILABLE');
      }
      if (existingUser?.google_id && existingUser.google_id !== googleId) {
        throw authError('A different Google account is already linked to this email.', 409, 'GOOGLE_ACCOUNT_ALREADY_LINKED');
      }
      if (!existingUser && !metadata.termsAccepted) {
        throw authError('Accept the Terms of Service before creating an account.', 400, 'TERMS_NOT_ACCEPTED');
      }

      db.transaction(() => {
        consumeOtp();
        if (existingUser) {
          db.prepare(`
            UPDATE users SET google_id = COALESCE(google_id, ?), avatar_url = COALESCE(?, avatar_url),
              is_email_verified = 1, updated_at = ?
            WHERE id = ?
          `).run(googleId, avatarUrl, now, existingUser.id);
          const existingRoles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?')
            .all(existingUser.id).map((r) => r.role);
          if (!existingRoles.includes(assignedRole) && assignedRole !== 'ADMIN') {
            db.prepare('INSERT INTO user_roles (id, user_id, role, assigned_at) VALUES (?, ?, ?, ?)')
              .run(uuidv4(), existingUser.id, assignedRole, now);
            if (assignedRole === 'LANDLORD') {
              db.prepare('INSERT OR IGNORE INTO landlord_profiles (id, user_id, created_at, updated_at) VALUES (?, ?, ?, ?)')
                .run(uuidv4(), existingUser.id, now, now);
            } else {
              db.prepare('INSERT OR IGNORE INTO renter_profiles (id, user_id, created_at, updated_at) VALUES (?, ?, ?, ?)')
                .run(uuidv4(), existingUser.id, now, now);
            }
          }
          userId = existingUser.id;
        } else {
          userId = uuidv4();
          db.prepare(`
            INSERT INTO users (
              id, email, full_name, google_id, avatar_url, active_role,
              is_email_verified, terms_accepted_at, terms_version, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, 'v1.0.0', ?, ?)
          `).run(userId, cleanEmail, fullName, googleId, avatarUrl, assignedRole, now, now, now);
          db.prepare('INSERT INTO user_roles (id, user_id, role, assigned_at) VALUES (?, ?, ?, ?)')
            .run(uuidv4(), userId, assignedRole, now);
          if (assignedRole === 'LANDLORD') {
            db.prepare('INSERT INTO landlord_profiles (id, user_id, created_at, updated_at) VALUES (?, ?, ?, ?)')
              .run(uuidv4(), userId, now, now);
          } else {
            db.prepare('INSERT INTO renter_profiles (id, user_id, created_at, updated_at) VALUES (?, ?, ?, ?)')
              .run(uuidv4(), userId, now, now);
          }
        }
      })();
    }

    const user = db.prepare(`
      SELECT id, email, full_name, avatar_url, active_role, is_email_verified, is_active, is_suspended
      FROM users WHERE id = ?
    `).get(userId);
    if (!user || user.is_suspended || !user.is_active) {
      throw authError('This account is currently unable to sign in.', 403, 'ACCOUNT_UNAVAILABLE');
    }
    const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(user.id).map((r) => r.role);
    const tokens = this.generateTokens(user, sessionInfo);
    this.recordAuthActivity({
      userId: user.id,
      eventType: activityType,
      success: true,
      sessionInfo,
      details: { sessionId: tokens.sessionId },
    });
    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        avatarUrl: user.avatar_url,
        activeRole: user.active_role,
        isEmailVerified: !!user.is_email_verified,
        roles,
      },
      ...tokens,
    };
  }

  static async verifyGoogleOtp(args) {
    return this.verifyEmailOtp(args);
  }

  static async resendEmailOtp({ sessionToken }) {
    if (!sessionToken) throw authError('Verification session is required.', 400, 'INVALID_OTP_SESSION');
    const record = db.prepare(`
      SELECT * FROM email_otps
      WHERE (session_token = ? OR session_token = ?) AND is_used = 0
    `).get(hashToken(sessionToken), sessionToken);

    if (!record) {
      throw authError('Invalid or expired verification session.', 400, 'INVALID_OTP_SESSION');
    }

    const secondsElapsed = (Date.now() - new Date(record.last_sent_at).getTime()) / 1000;
    if (secondsElapsed < 60) {
      const waitSeconds = Math.ceil(60 - secondsElapsed);
      throw authError(`Please wait ${waitSeconds} second${waitSeconds === 1 ? '' : 's'} before requesting a new code.`, 429, 'OTP_RESEND_COOLDOWN');
    }
    if (record.resend_count >= 5) {
      throw authError('Maximum verification-code resends reached. Please start again.', 429, 'OTP_RESEND_LIMIT');
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);
    const now = nowIso();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

    const update = db.prepare(`
      UPDATE email_otps
      SET otp_hash = ?, attempts_left = 5, expires_at = ?, last_sent_at = ?,
        resend_count = resend_count + 1, updated_at = ?
      WHERE id = ? AND is_used = 0 AND resend_count < 5 AND last_sent_at <= ?
    `).run(
      otpHash,
      expiresAt,
      now,
      now,
      record.id,
      new Date(Date.now() - 60 * 1000).toISOString()
    );
    if (update.changes !== 1) {
      const current = db.prepare('SELECT is_used, resend_count, last_sent_at FROM email_otps WHERE id = ?')
        .get(record.id);
      if (!current || current.is_used) {
        throw authError('Invalid or expired verification session.', 400, 'INVALID_OTP_SESSION');
      }
      if (current.resend_count >= 5) {
        throw authError('Maximum verification-code resends reached. Please start again.', 429, 'OTP_RESEND_LIMIT');
      }
      const waitSeconds = Math.ceil(60 - (Date.now() - new Date(current.last_sent_at).getTime()) / 1000);
      if (waitSeconds > 0) {
        throw authError(
          `Please wait ${waitSeconds} second${waitSeconds === 1 ? '' : 's'} before requesting a new code.`,
          429,
          'OTP_RESEND_COOLDOWN'
        );
      }
      throw authError('Verification session is no longer valid. Please start again.', 400, 'INVALID_OTP_SESSION');
    }

    let metadata;
    try {
      metadata = JSON.parse(record.metadata || '{}');
    } catch {
      db.prepare('UPDATE email_otps SET is_used = 1, updated_at = ? WHERE id = ?').run(nowIso(), record.id);
      throw authError('Verification session is invalid. Please start again.', 400, 'INVALID_OTP_SESSION');
    }

    try {
      await MailerService.sendOtpEmail({
        to: record.email,
        fullName: metadata.fullName || record.email.split('@')[0],
        otp,
        purpose: record.purpose || 'EMAIL_AUTHENTICATION',
      });
    } catch (error) {
      db.prepare('UPDATE email_otps SET is_used = 1, updated_at = ? WHERE id = ?').run(nowIso(), record.id);
      throw error;
    }

    return {
      message: 'A fresh verification code has been sent to your email.',
      expiresAt,
      cooldownSeconds: 60,
    };
  }

  static async resendGoogleOtp(args) {
    return this.resendEmailOtp(args);
  }

  static getGoogleOAuthStatus() {
    const isConfigured = !!(config.google.clientId && config.google.clientSecret);
    const missing = [];
    if (!config.google.clientId) missing.push('GOOGLE_CLIENT_ID');
    if (!config.google.clientSecret) missing.push('GOOGLE_CLIENT_SECRET');

    return {
      configured: isConfigured,
      missingConfig: missing,
      clientId: isConfigured ? config.google.clientId : null,
      callbackUrl: config.google.callbackUrl,
    };
  }
}

export default AuthService;

