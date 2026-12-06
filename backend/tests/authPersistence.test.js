import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('verified accounts persist across database process restarts', () => {
  const testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'griha-auth-persistence-'));
  const databaseFile = path.join(testDir, 'auth.sqlite');
  const email = `restart-${crypto.randomUUID()}@example.test`;
  const env = {
    ...process.env,
    DB_FILE: databaseFile,
    NODE_ENV: 'test',
    TEST_ACCOUNT_EMAIL: email,
  };

  try {
    const registration = spawnSync(process.execPath, ['--input-type=module', '-e', `
      import { initDatabase, db } from './src/db/database.js';
      import AuthService from './src/services/authService.js';
      import MailerService from './src/services/mailerService.js';

      initDatabase();
      let otp;
      MailerService.sendOtpEmail = async (message) => {
        otp = message.otp;
        return { success: true, mode: 'test-transport' };
      };
      const password = 'RestartTest@123';
      const pending = await AuthService.register({
        email: process.env.TEST_ACCOUNT_EMAIL,
        password,
        confirmPassword: password,
        fullName: 'Restart Persistence Test',
        phone: '+91 9876543210',
        role: 'RENTER',
        termsAccepted: true,
      });
      const verified = await AuthService.verifyEmailOtp({
        sessionToken: pending.sessionToken,
        otp,
      });
      console.log(JSON.stringify({ id: verified.user.id }));
      db.close();
    `], { cwd: backendDir, env, encoding: 'utf8' });

    assert.strictEqual(registration.status, 0, registration.stderr || registration.stdout);
    const { id } = JSON.parse(registration.stdout.trim());

    const restarted = spawnSync(process.execPath, ['--input-type=module', '-e', `
      import { initDatabase, db } from './src/db/database.js';
      import AuthService from './src/services/authService.js';

      initDatabase();
      const user = db.prepare(
        'SELECT id, email, password_hash, is_email_verified, is_active FROM users WHERE lower(email) = ?'
      ).get(process.env.TEST_ACCOUNT_EMAIL.toLowerCase());
      if (!user || user.id !== process.env.TEST_USER_ID || !user.password_hash || !user.is_email_verified || !user.is_active) {
        throw new Error('Verified account did not persist after restart.');
      }
      const login = await AuthService.login({
        email: process.env.TEST_ACCOUNT_EMAIL,
        password: 'RestartTest@123',
      });
      if (login.user?.id !== user.id) throw new Error('Verified account could not sign in after restart.');
      console.log(JSON.stringify({ persisted: true }));
      db.close();
    `], {
      cwd: backendDir,
      env: { ...env, TEST_USER_ID: id },
      encoding: 'utf8',
    });

    assert.strictEqual(restarted.status, 0, restarted.stderr || restarted.stdout);
    assert.deepStrictEqual(JSON.parse(restarted.stdout.trim()), { persisted: true });
  } finally {
    fs.rmSync(testDir, { recursive: true, force: true });
  }
});
