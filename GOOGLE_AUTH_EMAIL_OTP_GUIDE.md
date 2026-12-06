# Email Authentication Setup and Deployment

## Current implementation status

The authentication interface uses email and password only. Registration verification and password recovery require a working SMTP account; the application does not print verification codes or return them in API responses. Seeded sample accounts are not sign-in credentials. Optional legacy Google OAuth backend endpoints remain available but are not exposed in the authentication interface.

Authentication uses short-lived access cookies and rotating, persisted refresh sessions. Cookies are HttpOnly and SameSite Strict; access and refresh tokens are not returned in JSON or stored in browser local storage. Google OAuth uses one-time server-side state, PKCE, and verified OpenID Connect ID tokens. Do not deploy the site and API on unrelated registrable domains without designing a compatible CSRF and cookie policy.

## Optional legacy Google OAuth backend configuration

1. In Google Cloud Console, create or select the Griha Saathi project.
2. Configure the OAuth consent screen. Choose **External** unless access is restricted to a managed Google Workspace organization. Add the product support and developer contact details. If the consent screen remains in **Testing**, add each permitted Google account as a test user. Publishing or verification is managed in Google Cloud Console and cannot be performed by this repository.
3. Create an OAuth client ID of type **Web application**.
4. Add the website origin under **Authorized JavaScript origins**:

   ```text
   http://localhost:5173
   https://your-production-website.example
   ```

5. Add the API callback under **Authorized redirect URIs**:

   ```text
   http://localhost:5000/api/v1/auth/google/callback
   https://your-production-api.example/api/v1/auth/google/callback
   ```

6. Put the client ID and secret only in `backend/.env`:

   ```dotenv
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-client-secret
   GOOGLE_CALLBACK_URL=http://localhost:5000/api/v1/auth/google/callback
   FRONTEND_URL=http://localhost:5173
   CORS_ORIGIN=http://localhost:5173
   ```

   Use the production HTTPS URLs in production. Never put the client secret in a `VITE_` variable or frontend file.

The legacy status endpoint, `GET /api/v1/auth/google/status`, reports whether the server has the required configuration. This integration is not required for email/password authentication or displayed in the web interface.

## Email delivery

Registration verification codes and password-reset links require SMTP. Add working credentials to `backend/.env`; for Gmail, use a dedicated account with 2-Step Verification and an app password:

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-mailbox@example.com
SMTP_PASS=your-provider-app-password
FROM_EMAIL=Griha Saathi <no-reply@your-domain.example>
```

If delivery is not configured or fails, the operation returns an explicit service error. Codes and reset tokens are never written to server logs or returned to the browser. Password recovery uses a one-time, hashed token with a short expiry; the frontend removes it from the URL fragment after reading it.

## Production secrets and cookies

Create separate, random values for `JWT_SECRET`, `REFRESH_TOKEN_SECRET`, and `ENCRYPTION_KEY`. The first two must be at least 32 characters; the AES-256 key must be 64 hexadecimal characters. For example, generate candidate values locally with Node:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Do not reuse one key for multiple purposes, commit `.env`, or copy values from `.env.example`. Production startup rejects missing or known example secrets. Serve the frontend and API over HTTPS, restrict CORS to the real frontend origin, and keep the API and frontend on the same site so the strict HttpOnly cookies work as configured.

## Database support and safe PostgreSQL path

The current data layer is synchronous Better-SQLite3. `DATABASE_URL` is not read and setting `DB_TYPE=postgres` fails explicitly; a PostgreSQL service or port in deployment documentation does not enable PostgreSQL support.

For local development or a single-instance deployment, SQLite requires a persistent, backed-up volume and a single writer process. PostgreSQL is the recommended production target for horizontal scaling, but this repository is not ready to switch directly. A safe migration requires:

1. Introduce and test an asynchronous database abstraction; the current synchronous SQLite queries cannot be redirected by changing an environment variable.
2. Create versioned PostgreSQL schema migrations and preserve SQLite migrations for local development.
3. Take a consistent SQLite backup and record table counts, foreign-key checks, and key uniqueness constraints.
4. Copy data into PostgreSQL without deleting or replacing the SQLite source; reconcile row counts, foreign keys, unique email/provider IDs, and representative application reads.
5. Run a read-only/shadow validation period, then schedule a controlled cutover with a tested rollback to the untouched backup.

No PostgreSQL migration or production database cutover has been performed.

## Useful checks

From `backend`:

```powershell
npm test
```

Check Google configuration without revealing secrets:

```powershell
Invoke-RestMethod http://localhost:5000/api/v1/auth/google/status
```

