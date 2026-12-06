const baseUrl = process.env.AUTH_API_BASE_URL || 'http://localhost:5000/api/v1';

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  return { response, body: await response.json() };
}

function responseCookies(response) {
  const headers = response.headers.getSetCookie?.() || [response.headers.get('set-cookie')].filter(Boolean);
  return Object.fromEntries(headers.map((header) => {
    const pair = header.split(';', 1)[0];
    const separator = pair.indexOf('=');
    return [pair.slice(0, separator), pair.slice(separator + 1)];
  }));
}

function cookieHeader(cookies) {
  return Object.entries(cookies)
    .filter(([, value]) => value)
    .map(([name, value]) => `${name}=${value}`)
    .join('; ');
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
  console.log(`PASS ${message}`);
}

async function main() {
  const status = await request('/auth/google/status');
  assert(
    status.response.ok && status.body.success && typeof status.body.data?.configured === 'boolean',
    'Google OAuth reports actual configuration readiness.'
  );

  const email = process.env.AUTH_TEST_EMAIL;
  const password = process.env.AUTH_TEST_PASSWORD;
  if (!email || !password) {
    console.log('SKIP cookie-session scenarios: set AUTH_TEST_EMAIL and AUTH_TEST_PASSWORD for a verified test account.');
    console.log('Email registration and recovery are not attempted by this script because they send real email.');
    return;
  }

  const login = await request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  assert(login.response.ok && login.body.success && login.body.data?.user, 'Verified account can sign in.');
  assert(
    !login.body.data.accessToken && !login.body.data.refreshToken,
    'Login response does not expose bearer or refresh tokens in JSON.'
  );

  const cookies = responseCookies(login.response);
  const accessCookie = login.response.headers.getSetCookie?.().find((header) => header.startsWith('access_token='));
  const refreshCookie = login.response.headers.getSetCookie?.().find((header) => header.startsWith('refresh_token='));
  assert(!!cookies.access_token && !!cookies.refresh_token, 'Login sets access and refresh cookies.');
  assert(
    accessCookie?.includes('HttpOnly') && accessCookie.includes('SameSite=Strict') &&
      refreshCookie?.includes('HttpOnly') && refreshCookie.includes('SameSite=Strict'),
    'Session cookies are HttpOnly and SameSite=Strict.'
  );

  const me = await request('/auth/me', { headers: { Cookie: cookieHeader(cookies) } });
  assert(me.response.ok && me.body.data?.email === login.body.data.user.email, 'Cookie-authenticated session restores the account.');

  const refreshed = await request('/auth/refresh', {
    method: 'POST',
    headers: { Cookie: cookieHeader(cookies) },
  });
  assert(refreshed.response.ok && !refreshed.body.data?.accessToken && !refreshed.body.data?.refreshToken,
    'Refresh rotates tokens without returning them in JSON.');
  Object.assign(cookies, responseCookies(refreshed.response));

  const refreshedMe = await request('/auth/me', { headers: { Cookie: cookieHeader(cookies) } });
  assert(refreshedMe.response.ok, 'Rotated cookie session remains valid.');

  const logout = await request('/auth/logout', {
    method: 'POST',
    headers: { Cookie: cookieHeader(cookies) },
  });
  assert(logout.response.ok && logout.body.success, 'Logout revokes the active session.');
  const afterLogout = await request('/auth/me', { headers: { Cookie: cookieHeader(cookies) } });
  assert(afterLogout.response.status === 401, 'Revoked cookies cannot access authenticated endpoints.');
}

main().catch((error) => {
  console.error(`Authentication cookie-session check failed: ${error.message}`);
  process.exitCode = 1;
});
