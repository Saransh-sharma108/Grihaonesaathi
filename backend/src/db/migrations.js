const migrations = [
  {
    version: 1,
    up(db) {
      db.exec(`
        CREATE TABLE auth_sessions (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          created_at TEXT NOT NULL,
          expires_at TEXT NOT NULL,
          last_used_at TEXT NOT NULL,
          revoked_at TEXT,
          ip_prefix TEXT,
          user_agent TEXT
        );

        CREATE TABLE auth_refresh_tokens (
          id TEXT PRIMARY KEY,
          session_id TEXT NOT NULL REFERENCES auth_sessions(id) ON DELETE CASCADE,
          token_hash TEXT NOT NULL UNIQUE,
          expires_at TEXT NOT NULL,
          created_at TEXT NOT NULL,
          consumed_at TEXT,
          replaced_by_hash TEXT
        );

        CREATE TABLE oauth_transactions (
          state_hash TEXT PRIMARY KEY,
          role TEXT NOT NULL,
          intent TEXT NOT NULL,
          terms_accepted INTEGER NOT NULL DEFAULT 0,
          nonce TEXT NOT NULL,
          code_verifier TEXT NOT NULL,
          created_at TEXT NOT NULL,
          expires_at TEXT NOT NULL,
          consumed_at TEXT
        );

        CREATE TABLE auth_activity (
          id TEXT PRIMARY KEY,
          user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
          event_type TEXT NOT NULL,
          success INTEGER NOT NULL,
          ip_prefix TEXT,
          user_agent TEXT,
          details TEXT NOT NULL DEFAULT '{}',
          created_at TEXT NOT NULL
        );

        CREATE INDEX idx_auth_sessions_user_created
          ON auth_sessions(user_id, created_at DESC);
        CREATE INDEX idx_auth_refresh_tokens_session
          ON auth_refresh_tokens(session_id, expires_at);
        CREATE INDEX idx_oauth_transactions_expiry
          ON oauth_transactions(expires_at);
        CREATE INDEX idx_auth_activity_user_created
          ON auth_activity(user_id, created_at DESC);
      `);

      const otpColumns = db.pragma('table_info(email_otps)');
      if (!otpColumns.some((column) => column.name === 'resend_count')) {
        db.exec('ALTER TABLE email_otps ADD COLUMN resend_count INTEGER NOT NULL DEFAULT 0');
      }
    },
  },
  {
    version: 2,
    up(db) {
      db.exec(`
        CREATE TABLE predefined_account_mappings (
          id TEXT PRIMARY KEY,
          login_identifier TEXT NOT NULL COLLATE NOCASE UNIQUE,
          email TEXT NOT NULL COLLATE NOCASE UNIQUE,
          display_name TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('RENTER', 'LANDLORD')),
          claimed_user_id TEXT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);

      const now = new Date().toISOString();
      const addMapping = db.prepare(`
        INSERT INTO predefined_account_mappings (
          id, login_identifier, email, display_name, role, claimed_user_id, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?)
      `);
      addMapping.run(
        'predefined-saransh',
        'sharma108saransh',
        'sharma108saransh@gmail.com',
        'Saransh',
        'RENTER',
        now,
        now
      );
      addMapping.run(
        'predefined-aryan',
        'saransh.one.id@gmail.com',
        'saransh.one.id@gmail.com',
        'Aryan',
        'LANDLORD',
        now,
        now
      );
    },
  },
  {
    version: 3,
    up(db) {
      db.exec(`
        ALTER TABLE predefined_account_mappings
          ADD COLUMN description TEXT NOT NULL DEFAULT '';
        ALTER TABLE predefined_account_mappings
          ADD COLUMN selection_enabled INTEGER NOT NULL DEFAULT 0
          CHECK (selection_enabled IN (0, 1));

        UPDATE predefined_account_mappings
        SET description = 'Discover homes, compare properties and manage rental enquiries.',
          selection_enabled = 1
        WHERE id = 'predefined-saransh';

        UPDATE predefined_account_mappings
        SET description = 'List properties, manage listings and handle renter enquiries.',
          selection_enabled = 1
        WHERE id = 'predefined-aryan';
      `);
    },
  },
];

export function runMigrations(db) {
  let version = db.pragma('user_version', { simple: true });

  for (const migration of migrations) {
    if (migration.version <= version) continue;

    db.transaction(() => {
      migration.up(db);
      db.pragma(`user_version = ${migration.version}`);
    })();

    version = migration.version;
  }
}
