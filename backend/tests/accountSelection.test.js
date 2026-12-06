import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('profile selection is database-backed and only activates accounts after email OTP verification', () => {
  const testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'griha-account-selection-'));
  const env = {
    ...process.env,
    DB_FILE: path.join(testDir, 'accounts.sqlite'),
    NODE_ENV: 'test',
    SMTP_USER: '',
    SMTP_PASS: '',
  };
  const script = `
    import assert from 'node:assert/strict';
    import bcrypt from 'bcryptjs';
    import request from 'supertest';
    import { createApp } from './src/app.js';
    import { db, initDatabase } from './src/db/database.js';
    import MailerService from './src/services/mailerService.js';

    initDatabase();
    const app = createApp();
    const deliveredOtps = new Map();
    MailerService.sendOtpEmail = async ({ to, otp }) => {
      deliveredOtps.set(to.toLowerCase(), otp);
      return { success: true, mode: 'test-transport' };
    };

    const profileResponse = await request(app).get('/api/v1/auth/predefined-accounts');
    assert.equal(profileResponse.status, 200);
    assert.deepEqual(
      profileResponse.body.data.accounts.map(({ email, displayName, role, description }) => ({
        email,
        displayName,
        role,
        description,
      })),
      [
        {
          email: 'sharma108saransh@gmail.com',
          displayName: 'Saransh',
          role: 'RENTER',
          description: 'Discover homes, compare properties and manage rental enquiries.',
        },
        {
          email: 'saransh.one.id@gmail.com',
          displayName: 'Aryan',
          role: 'LANDLORD',
          description: 'List properties, manage listings and handle renter enquiries.',
        },
      ]
    );
    assert.deepEqual(profileResponse.body.data.emailVerification, {
      available: false,
      status: 'not_configured',
    });

    const invalidClaim = await request(app)
      .post('/api/v1/auth/predefined-accounts/claim')
      .send({
        accountId: 'not-a-database-profile',
        email: 'third-party@example.test',
        password: 'ThirdParty@123',
        confirmPassword: 'ThirdParty@123',
        phone: '+91 9876543210',
        termsAccepted: true,
      });
    assert.equal(invalidClaim.status, 404);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM users').get().count, 0);

    for (const account of [
      {
        id: 'predefined-saransh',
        email: 'sharma108saransh@gmail.com',
        loginIdentifier: 'sharma108saransh',
        displayName: 'Saransh',
        role: 'RENTER',
        password: 'SaranshClaim@123',
        injectedRole: 'LANDLORD',
      },
      {
        id: 'predefined-aryan',
        email: 'saransh.one.id@gmail.com',
        loginIdentifier: 'saransh.one.id@gmail.com',
        displayName: 'Aryan',
        role: 'LANDLORD',
        password: 'AryanClaim@123',
        injectedRole: 'RENTER',
      },
    ]) {
      const agent = request.agent(app);
      const pending = await agent
        .post('/api/v1/auth/predefined-accounts/claim')
        .send({
          accountId: account.id,
          email: 'third-party@example.test',
          fullName: 'Injected Name',
          role: account.injectedRole,
          password: account.password,
          confirmPassword: account.password,
          phone: '+91 9876543210',
          termsAccepted: true,
        });
      assert.equal(pending.status, 202);
      assert.equal(pending.body.data.email, account.email);
      assert.equal(pending.body.data.requiresEmailVerification, true);

      const beforeVerification = await agent.get('/api/v1/auth/me');
      assert.equal(beforeVerification.status, 401);
      assert.equal(db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(account.email), undefined);
      assert.equal(
        db.prepare('SELECT claimed_user_id FROM predefined_account_mappings WHERE id = ?').get(account.id).claimed_user_id,
        null
      );

      const wrongOtp = await agent
        .post('/api/v1/auth/email/verify-otp')
        .send({ otp: '000000' });
      assert.equal(wrongOtp.status, 400);
      assert.equal(db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(account.email), undefined);

      const verified = await agent
        .post('/api/v1/auth/email/verify-otp')
        .send({ otp: deliveredOtps.get(account.email) });
      assert.equal(verified.status, 200);
      assert.equal(verified.body.data.user.fullName, account.displayName);
      assert.equal(verified.body.data.user.activeRole, account.role);
      assert.equal(verified.body.data.user.isEmailVerified, true);
      assert.deepEqual(verified.body.data.user.roles, [account.role]);

      const login = await agent
        .post('/api/v1/auth/login')
        .send({ identifier: account.loginIdentifier, password: account.password });
      assert.equal(login.status, 200);
      assert.equal(login.body.data.user.activeRole, account.role);
      assert.equal(login.body.data.user.fullName, account.displayName);
    }

    const existingEmail = 'existing-owner@example.test';
    const existingUserId = 'existing-owner-user';
    const existingPasswordHash = await bcrypt.hash('ExistingOwner@123', 12);
    const now = new Date().toISOString();
    db.prepare(\`
      INSERT INTO predefined_account_mappings (
        id, login_identifier, email, display_name, role, claimed_user_id,
        created_at, updated_at, description, selection_enabled
      ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, 1)
    \`).run(
      'predefined-existing-owner',
      'existing-owner',
      existingEmail,
      'Mapped Name',
      'LANDLORD',
      now,
      now,
      'Conflict test profile'
    );
    db.prepare(\`
      INSERT INTO users (
        id, email, password_hash, full_name, active_role, is_email_verified,
        is_active, is_suspended, terms_accepted_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'RENTER', 1, 1, 0, ?, ?, ?)
    \`).run(existingUserId, existingEmail, existingPasswordHash, 'Existing User', now, now, now);
    db.prepare('INSERT INTO user_roles (id, user_id, role, assigned_at) VALUES (?, ?, ?, ?)')
      .run('existing-owner-role', existingUserId, 'RENTER', now);

    const conflict = await request(app)
      .post('/api/v1/auth/predefined-accounts/claim')
      .send({
        accountId: 'predefined-existing-owner',
        password: 'AttemptedClaim@123',
        confirmPassword: 'AttemptedClaim@123',
        phone: '+91 9876543210',
        termsAccepted: true,
      });
    assert.equal(conflict.status, 409);
    assert.equal(conflict.body.error.code, 'PREDEFINED_ACCOUNT_CONFLICT');
    const preserved = db.prepare(\`
      SELECT full_name, password_hash, active_role, is_email_verified
      FROM users WHERE id = ?
    \`).get(existingUserId);
    assert.deepEqual(preserved, {
      full_name: 'Existing User',
      password_hash: existingPasswordHash,
      active_role: 'RENTER',
      is_email_verified: 1,
    });
    assert.equal(
      db.prepare('SELECT claimed_user_id FROM predefined_account_mappings WHERE id = ?')
        .get('predefined-existing-owner').claimed_user_id,
      null
    );

    db.close();
    console.log(JSON.stringify({
      listedProfiles: 2,
      otpVerifiedClaims: 2,
      invalidProfileRejected: true,
      existingUserPreserved: true,
    }));
  `;

  try {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: backendDir,
      env,
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const outputLines = result.stdout.trim().split(/\r?\n/);
    assert.deepEqual(JSON.parse(outputLines[outputLines.length - 1]), {
      listedProfiles: 2,
      otpVerifiedClaims: 2,
      invalidProfileRejected: true,
      existingUserPreserved: true,
    });
  } finally {
    fs.rmSync(testDir, { recursive: true, force: true });
  }
});
