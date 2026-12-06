const baseUrl = process.env.AUTH_API_BASE_URL || 'http://localhost:5000/api/v1';

async function getJson(path) {
  const response = await fetch(`${baseUrl}${path}`);
  return { response, body: await response.json() };
}

async function main() {
  const status = await getJson('/auth/google/status');
  if (!status.response.ok || !status.body.success || typeof status.body.data?.configured !== 'boolean') {
    throw new Error('Google OAuth status endpoint did not return its readiness status.');
  }

  console.log(`Google OAuth configured: ${status.body.data.configured}`);
  if (status.body.data.missingConfig?.length) {
    console.log(`Missing server configuration: ${status.body.data.missingConfig.join(', ')}`);
  }

  const authorization = await getJson('/auth/google/url?role=RENTER');
  if (!status.body.data.configured) {
    if (authorization.response.status !== 503 ||
        authorization.body.error?.code !== 'GOOGLE_OAUTH_NOT_CONFIGURED') {
      throw new Error('Unconfigured Google OAuth did not fail with the expected explicit status.');
    }
    console.log('Google authorization correctly refuses to start without credentials.');
  } else {
    if (!authorization.response.ok || !authorization.body.data?.url) {
      throw new Error('Google authorization URL could not be generated.');
    }
    const url = new URL(authorization.body.data.url);
    if (!url.searchParams.get('state') ||
        url.searchParams.get('code_challenge_method') !== 'S256' ||
        !url.searchParams.get('nonce')) {
      throw new Error('Google authorization URL is missing state, PKCE, or nonce protection.');
    }
    console.log('Google authorization URL includes state, S256 PKCE, and nonce.');
  }

  console.log('Live email-OTP completion is not attempted: it requires configured SMTP and access to the recipient mailbox.');
}

main().catch((error) => {
  console.error(`Google OAuth readiness check failed: ${error.message}`);
  process.exitCode = 1;
});
