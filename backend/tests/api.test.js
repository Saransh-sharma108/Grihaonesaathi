import test from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { initDatabase } from '../src/db/database.js';
import { seedDatabase } from '../src/db/seed.js';

test('Griha Saathi Backend Suite', async (t) => {
  initDatabase();
  await seedDatabase();
  const app = createApp();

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

  await t.test('POST /api/v1/auth/login authenticates verified landlord', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'landlord.sharma@grihasaathi.in',
        password: 'GrihaSaathi@2026',
      });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.accessToken);
    assert.strictEqual(res.body.data.user.email, 'landlord.sharma@grihasaathi.in');
  });

  await t.test('POST /api/v1/auth/login rejects invalid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'landlord.sharma@grihasaathi.in',
        password: 'WrongPassword123!',
      });
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.error.code, 'INVALID_CREDENTIALS');
  });
});

