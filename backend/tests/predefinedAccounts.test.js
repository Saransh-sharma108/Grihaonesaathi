import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('predefined identities are only claimed through verified registration', () => {
  const testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'griha-predefined-accounts-'));
  const env = {
    ...process.env,
    DB_FILE: path.join(testDir, 'accounts.sqlite'),
    NODE_ENV: 'test',
  };
  const script = `
    import assert from 'node:assert/strict';
    import bcrypt from 'bcryptjs';
    import request from 'supertest';
    import { createApp } from './src/app.js';
    import { db, initDatabase } from './src/db/database.js';
    import AuthService from './src/services/authService.js';
    import MailerService from './src/services/mailerService.js';

    initDatabase();
    const app = createApp();
    const deliveredOtps = new Map();
    MailerService.sendOtpEmail = async ({ to, otp }) => {
      deliveredOtps.set(to.toLowerCase(), otp);
      return { success: true, mode: 'test-transport' };
    };

    const expectedMappings = [
      {
        identifier: 'sharma108saransh',
        email: 'sharma108saransh@gmail.com',
        displayName: 'Saransh',
        role: 'RENTER',
        password: 'SaranshTest@123',
        submittedName: 'Untrusted Submitted Name',
        submittedRole: 'LANDLORD',
      },
      {
        identifier: 'saransh.one.id@gmail.com',
        email: 'saransh.one.id@gmail.com',
        displayName: 'Aryan',
        role: 'LANDLORD',
        password: 'AryanTest@123',
        submittedName: 'Different Submitted Name',
        submittedRole: 'RENTER',
      },
    ];

    for (const account of expectedMappings) {
      const before = db.prepare(
        'SELECT claimed_user_id FROM predefined_account_mappings WHERE lower(email) = ?'
      ).get(account.email);
      assert.deepEqual(before, { claimed_user_id: null });
      assert.equal(db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(account.email), undefined);

      const unclaimedLogin = await request(app)
        .post('/api/v1/auth/login')
        .send({ identifier: account.identifier, password: account.password });
      assert.equal(unclaimedLogin.status, 401);

      const pending = await AuthService.register({
        email: account.email,
        password: account.password,
        confirmPassword: account.password,
        fullName: account.submittedName,
        phone: '+91 9876543210',
        role: account.submittedRole,
        termsAccepted: true,
      });
      assert.equal(db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(account.email), undefined);
      assert.equal(
        db.prepare('SELECT claimed_user_id FROM predefined_account_mappings WHERE lower(email) = ?')
          .get(account.email).claimed_user_id,
        null
      );

      const verified = await AuthService.verifyEmailOtp({
        sessionToken: pending.sessionToken,
        otp: deliveredOtps.get(account.email),
      });
      assert.equal(verified.user.fullName, account.displayName);
      assert.equal(verified.user.activeRole, account.role);
      assert.equal(verified.user.isEmailVerified, true);
      assert.deepEqual(verified.user.roles, [account.role]);

      const claimed = db.prepare(\`
        SELECT mappings.claimed_user_id, users.full_name, users.active_role
        FROM predefined_account_mappings mappings
        JOIN users ON users.id = mappings.claimed_user_id
        WHERE lower(mappings.email) = ?
      \`).get(account.email);
      assert.equal(claimed.claimed_user_id, verified.user.id);
      assert.equal(claimed.full_name, account.displayName);
      assert.equal(claimed.active_role, account.role);

      const login = await request(app)
        .post('/api/v1/auth/login')
        .send({ identifier: account.identifier, password: account.password });
      assert.equal(login.status, 200);
      assert.equal(login.body.data.user.fullName, account.displayName);
      assert.equal(login.body.data.user.activeRole, account.role);

      const wrongPassword = await request(app)
        .post('/api/v1/auth/login')
        .send({ identifier: account.identifier, password: 'WrongPassword@123' });
      assert.equal(wrongPassword.status, 401);
      assert.equal(wrongPassword.body.error.code, 'INVALID_CREDENTIALS');
    }

    const existingEmail = 'existing-owner@example.test';
    const existingUserId = 'existing-owner-user';
    const existingPasswordHash = await bcrypt.hash('ExistingOwner@123', 12);
    const now = new Date().toISOString();
    db.prepare(\`
      INSERT INTO predefined_account_mappings (
        id, login_identifier, email, display_name, role, claimed_user_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?)
    \`).run('predefined-existing-owner', 'existing-owner', existingEmail, 'Mapped Name', 'LANDLORD', now, now);
    db.prepare(\`
      INSERT INTO users (
        id, email, password_hash, full_name, active_role, is_email_verified, is_active,
        is_suspended, terms_accepted_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'RENTER', 1, 1, 0, ?, ?, ?)
    \`).run(existingUserId, existingEmail, existingPasswordHash, 'Existing User', now, now, now);
    db.prepare('INSERT INTO user_roles (id, user_id, role, assigned_at) VALUES (?, ?, ?, ?)')
      .run('existing-owner-role', existingUserId, 'RENTER', now);

    const pendingDuplicate = await AuthService.register({
      email: existingEmail,
      password: 'NewPassword@123',
      confirmPassword: 'NewPassword@123',
      fullName: 'Attempted Replacement',
      phone: '+91 9876543210',
      role: 'LANDLORD',
      termsAccepted: true,
    });
    const duplicateVerification = await AuthService.verifyEmailOtp({
      sessionToken: pendingDuplicate.sessionToken,
      otp: deliveredOtps.get(existingEmail),
    });
    assert.equal(duplicateVerification.registrationExists, true);
    const untouchedUser = db.prepare(\`
      SELECT full_name, password_hash, active_role, is_email_verified
      FROM users WHERE id = ?
    \`).get(existingUserId);
    assert.equal(untouchedUser.full_name, 'Existing User');
    assert.equal(untouchedUser.password_hash, existingPasswordHash);
    assert.equal(untouchedUser.active_role, 'RENTER');
    assert.equal(untouchedUser.is_email_verified, 1);
    assert.equal(
      db.prepare('SELECT claimed_user_id FROM predefined_account_mappings WHERE id = ?')
        .get('predefined-existing-owner').claimed_user_id,
      null
    );

    db.close();
    console.log(JSON.stringify({ predefinedAccountsVerified: 2, existingAccountPreserved: true }));
  `;

  try {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: backendDir,
      env,
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const outputLines = result.stdout.trim().split(/\r?\n/);
    assert.deepEqual(
      JSON.parse(outputLines[outputLines.length - 1]),
      { predefinedAccountsVerified: 2, existingAccountPreserved: true }
    );
  } finally {
    fs.rmSync(testDir, { recursive: true, force: true });
  }
});
