import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('claimed renter and landlord share owned property listings and authorized persistent conversations', () => {
  const testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'griha-rental-workflow-'));
  const env = {
    ...process.env,
    DB_FILE: path.join(testDir, 'workflow.sqlite'),
    NODE_ENV: 'test',
    SMTP_USER: '',
    SMTP_PASS: '',
  };
  const script = `
    import assert from 'node:assert/strict';
    import fs from 'node:fs';
    import path from 'node:path';
    import { fileURLToPath } from 'node:url';
    import Database from 'better-sqlite3';
    import request from 'supertest';
    import { createApp } from './src/app.js';
    import { db, initDatabase } from './src/db/database.js';
    import MailerService from './src/services/mailerService.js';
    import PropertyImageService from './src/services/propertyImageService.js';

    initDatabase();
    const app = createApp();
    const deliveredOtps = new Map();
    let imageUrls = [];
    MailerService.sendOtpEmail = async ({ to, otp }) => {
      deliveredOtps.set(to.toLowerCase(), otp);
      return { success: true, mode: 'test-transport' };
    };

    async function claimAndLogin({ accountId, email, password, name, role, identifier = email }) {
      const agent = request.agent(app);
      const pending = await agent.post('/api/v1/auth/predefined-accounts/claim').send({
        accountId,
        password,
        confirmPassword: password,
        phone: '+91 9876543210',
        termsAccepted: true,
      });
      assert.equal(pending.status, 202, JSON.stringify(pending.body));
      const verified = await agent.post('/api/v1/auth/email/verify-otp').send({
        otp: deliveredOtps.get(email),
      });
      assert.equal(verified.status, 200, JSON.stringify(verified.body));
      assert.equal(verified.body.data.user.fullName, name);
      assert.equal(verified.body.data.user.activeRole, role);

      const login = await agent.post('/api/v1/auth/login').send({ identifier, password });
      assert.equal(login.status, 200, JSON.stringify(login.body));
      assert.equal(login.body.data.user.fullName, name);
      assert.equal(login.body.data.user.activeRole, role);
      return agent;
    }

    try {
      const renter = await claimAndLogin({
        accountId: 'predefined-saransh',
        email: 'sharma108saransh@gmail.com',
        identifier: 'sharma108saransh',
        password: 'SaranshWorkflow@123',
        name: 'Saransh',
        role: 'RENTER',
      });
      const landlord = await claimAndLogin({
        accountId: 'predefined-aryan',
        email: 'saransh.one.id@gmail.com',
        password: 'AryanWorkflow@123',
        name: 'Aryan',
        role: 'LANDLORD',
      });

      const renterRoleSwitch = await renter.post('/api/v1/auth/switch-role').send({ targetRole: 'LANDLORD' });
      const landlordRoleSwitch = await landlord.post('/api/v1/auth/switch-role').send({ targetRole: 'RENTER' });
      assert.equal(renterRoleSwitch.status, 403);
      assert.equal(landlordRoleSwitch.status, 403);

      const onePixelPng = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC',
        'base64'
      );
      const listingPayload = {
        title: 'Workflow Test Home in South Delhi',
        description: 'A spacious, well-maintained rental home with natural light and secure building access.',
        category: 'APARTMENT',
        monthlyRentRupees: 32000,
        securityDepositRupees: 64000,
        maintenanceRupees: 1200,
        furnishing: 'SEMI_FURNISHED',
        bedrooms: 2,
        bathrooms: 2,
        balconies: 1,
        carpetAreaSqft: 1150,
        floorNumber: 2,
        totalFloors: 4,
        preferredTenants: ['Family'],
        availableFrom: '2026-12-01',
        location: {
          state: 'Delhi (NCT)',
          city: 'South Delhi',
          locality: 'Hauz Khas',
          postalCode: '110016',
          exactAddress: 'Test House, Hauz Khas',
          latitude: 28.5494,
          longitude: 77.2001,
        },
        amenities: ['Power Backup'],
      };
      const created = await landlord
        .post('/api/v1/properties')
        .field('payload', JSON.stringify(listingPayload))
        .attach('images', onePixelPng, { filename: 'property-front.png', contentType: 'image/png' })
        .attach('images', onePixelPng, { filename: 'property-room.png', contentType: 'image/png' });
      assert.equal(created.status, 201, JSON.stringify(created.body));
      const property = created.body.data;
      imageUrls = property.images;
      assert.equal(property.landlordName, 'Aryan');
      assert.ok(property.landlordId);
      assert.equal(property.images.length, 2);
      assert.ok(property.images[0].includes('/uploads/property-images/'));

      const storedImage = await request(app).get(new URL(property.images[0]).pathname);
      assert.equal(storedImage.status, 200);
      assert.match(storedImage.headers['content-type'], /image\\/png/);

      const discovered = await renter.get('/api/v1/properties/search');
      assert.equal(discovered.status, 200);
      assert.ok(discovered.body.data.some((item) => item.id === property.id));
      const detail = await renter.get('/api/v1/properties/' + property.id);
      assert.equal(detail.status, 200);
      assert.equal(detail.body.data.title, listingPayload.title);
      assert.equal(detail.body.data.landlordName, 'Aryan');
      assert.equal(detail.body.data.images[0], property.images[0]);

      const pausedByOtherUser = await renter
        .patch('/api/v1/properties/' + property.id + '/status')
        .send({ status: 'PAUSED' });
      assert.equal(pausedByOtherUser.status, 403);
      const paused = await landlord
        .patch('/api/v1/properties/' + property.id + '/status')
        .send({ status: 'PAUSED' });
      assert.equal(paused.status, 200);
      assert.equal(paused.body.data.status, 'PAUSED');
      const hiddenDetail = await renter.get('/api/v1/properties/' + property.id);
      assert.equal(hiddenDetail.status, 404);
      const resumed = await landlord
        .patch('/api/v1/properties/' + property.id + '/status')
        .send({ status: 'ACTIVE' });
      assert.equal(resumed.status, 200);

      const enquiry = await renter.post('/api/v1/connections/request').send({ propertyId: property.id });
      assert.equal(enquiry.status, 201, JSON.stringify(enquiry.body));
      const conversationId = enquiry.body.data.conversationId;
      assert.ok(conversationId);
      const reopened = await renter.post('/api/v1/connections/request').send({ propertyId: property.id });
      assert.equal(reopened.body.data.conversationId, conversationId);
      assert.equal(db.prepare('SELECT COUNT(*) AS count FROM conversations WHERE property_id = ?').get(property.id).count, 1);

      const firstMessage = await renter
        .post('/api/v1/messages/conversations/' + conversationId)
        .send({ content: 'Hello Aryan, I would like to know more about this home.' });
      assert.equal(firstMessage.status, 201, JSON.stringify(firstMessage.body));
      const landlordInbox = await landlord.get('/api/v1/messages/conversations');
      assert.equal(landlordInbox.body.data[0].unreadCount, 1);
      const landlordThread = await landlord.get('/api/v1/messages/conversations/' + conversationId);
      assert.equal(landlordThread.body.data[0].senderName, 'Saransh');
      assert.equal(landlordThread.body.data[0].isRead, true);

      const reply = await landlord
        .post('/api/v1/messages/conversations/' + conversationId)
        .send({ content: 'Hello Saransh, the property is available for viewing.' });
      assert.equal(reply.status, 201, JSON.stringify(reply.body));
      const renterInbox = await renter.get('/api/v1/messages/conversations');
      assert.equal(renterInbox.body.data[0].unreadCount, 1);
      const renterThread = await renter.get('/api/v1/messages/conversations/' + conversationId);
      assert.equal(renterThread.body.data.length, 2);
      assert.equal(renterThread.body.data[1].senderName, 'Aryan');
      assert.equal(renterThread.body.data[1].content, 'Hello Saransh, the property is available for viewing.');

      const outsider = request.agent(app);
      const outsiderEmail = 'unrelated-user@example.test';
      const outsiderRegistration = await outsider.post('/api/v1/auth/register').send({
        email: outsiderEmail,
        password: 'OutsiderWorkflow@123',
        confirmPassword: 'OutsiderWorkflow@123',
        fullName: 'Unrelated User',
        phone: '+91 9876543211',
        role: 'RENTER',
        termsAccepted: true,
      });
      assert.equal(outsiderRegistration.status, 202);
      const outsiderVerification = await outsider.post('/api/v1/auth/email/verify-otp').send({
        otp: deliveredOtps.get(outsiderEmail),
      });
      assert.equal(outsiderVerification.status, 200);
      const unauthorizedRead = await outsider.get('/api/v1/messages/conversations/' + conversationId);
      const unauthorizedSend = await outsider
        .post('/api/v1/messages/conversations/' + conversationId)
        .send({ content: 'Unauthorized access attempt.' });
      assert.equal(unauthorizedRead.status, 403);
      assert.equal(unauthorizedSend.status, 403);
      const unauthorizedConnections = await outsider.get('/api/v1/connections?role=LANDLORD');
      assert.equal(unauthorizedConnections.status, 403);

      const propertyId = property.id;
      const persistedConversationId = conversationId;
      const persistedImageUrl = property.images[0];
      db.close();
      const reopenedDatabase = new Database(process.env.DB_FILE, { readonly: true, fileMustExist: true });
      assert.equal(
        reopenedDatabase.prepare('SELECT COUNT(*) AS count FROM messages WHERE conversation_id = ?').get(persistedConversationId).count,
        2
      );
      assert.equal(
        reopenedDatabase.prepare('SELECT title FROM properties WHERE id = ?').get(propertyId).title,
        listingPayload.title
      );
      assert.equal(
        reopenedDatabase.prepare('SELECT image_url FROM property_images WHERE property_id = ?').get(propertyId).image_url,
        persistedImageUrl
      );
      const savedImagePath = path.join(
        process.cwd(),
        'data/property-images',
        path.basename(new URL(persistedImageUrl).pathname)
      );
      assert.equal(fs.existsSync(savedImagePath), true);
      reopenedDatabase.close();

      console.log(JSON.stringify({
        authenticatedAccounts: 2,
        propertyPublishedAndDiscovered: true,
        photoUploadServed: true,
        roleScopedListingManagement: true,
        twoWayMessages: 2,
        unauthorizedConversationAccessDenied: true,
        persistentAfterDatabaseReopen: true,
      }));
    } finally {
      if (db.open) db.close();
      await PropertyImageService.removeMany(imageUrls);
    }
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
      authenticatedAccounts: 2,
      propertyPublishedAndDiscovered: true,
      photoUploadServed: true,
      roleScopedListingManagement: true,
      twoWayMessages: 2,
      unauthorizedConversationAccessDenied: true,
      persistentAfterDatabaseReopen: true,
    });
  } finally {
    fs.rmSync(testDir, { recursive: true, force: true });
  }
});
