import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createApp } from '../src/app.js';
import db, { initDatabase } from '../src/db/database.js';
import { seedDatabase } from '../src/db/seed.js';
import config from '../src/config/env.js';
import AssistantService from '../src/services/assistantService.js';
import AssistantKnowledgeService from '../src/services/assistantKnowledgeService.js';

test('Saathi AI API', async (t) => {
  initDatabase();
  await seedDatabase();
  const app = createApp();

  await t.test('rejects invalid chat input', async () => {
    const response = await request(app).post('/api/v1/assistant/chat').send({ message: '  ' });
    assert.equal(response.status, 400);
    assert.equal(response.body.error.code, 'VALIDATION_ERROR');
  });

  await t.test('calculates monthly recurring rental expenses', async () => {
    const response = await request(app)
      .post('/api/v1/assistant/chat')
      .send({ message: 'Calculate monthly rental expense: rent ₹20,000, maintenance ₹2,000, utilities ₹3,000' });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.status, 'calculated');
    assert.match(response.body.data.reply, /₹25,000/);
    assert.match(response.body.data.reply, /excludes one-time deposits/);
  });

  await t.test('returns only matching live listings and exposes status, not owner data', async () => {
    const response = await request(app)
      .post('/api/v1/assistant/chat')
      .send({
        message: 'Show me 2 BHK apartments under ₹30,000 in Jammu',
        context: { userId: 'untrusted-client-id' },
      });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.status, 'results');
    assert.equal(response.body.data.classification, 'retrieved_from_database');
    assert.ok(response.body.data.properties.length > 0);
    assert.ok(response.body.data.sources.length > 0);
    for (const property of response.body.data.properties) {
      assert.equal(property.bedrooms, 2);
      assert.ok(property.monthlyRentRupees <= 30000);
      assert.equal(property.location.state, 'Jammu & Kashmir');
      assert.equal(property.isDemo, undefined);
      assert.equal(property.publicOwner, undefined);
      assert.ok(property.verificationStatus);
      assert.ok(property.availabilityStatus);
    }
  });

  await t.test('applies Hindi search filters and amenity aliases to live inventory', async () => {
    const hindi = await AssistantService.respond({
      message: 'मुझे जम्मू में 2 BHK अपार्टमेंट ₹30,000 तक दिखाओ',
    });
    assert.equal(hindi.status, 'results');
    assert.ok(hindi.properties.length > 0);
    assert.ok(hindi.properties.every((property) => property.monthlyRentRupees <= 30000));

    const elevator = await AssistantService.respond({ message: 'Show me properties with elevator' });
    assert.equal(elevator.status, 'results');
    assert.ok(elevator.properties.length > 0);
    assert.ok(elevator.properties.every((property) =>
      property.amenities.some((amenity) => /lift|elevator/i.test(amenity))
    ));
  });

  await t.test('compares only current database listings from conversation context', async () => {
    const search = await AssistantService.respond({ message: 'Show me rental properties' });
    assert.ok(search.properties.length >= 2);
    const comparison = await AssistantService.respond({
      message: 'Compare these listings',
      history: [{
        role: 'assistant',
        content: search.reply,
        propertyIds: search.properties.map((property) => property.id),
      }],
    });

    assert.equal(comparison.status, 'comparison');
    assert.equal(comparison.classification, 'retrieved_from_database');
    assert.ok(comparison.properties.length >= 2);
    assert.ok(comparison.sources.length >= 2);
    assert.match(comparison.reply, /Lowest listed rent/);
  });

  await t.test('re-fetches safe listing records for cited follow-up questions', async () => {
    const search = await AssistantService.respond({ message: 'Show me rental properties' });
    const originalFetch = globalThis.fetch;
    const originalKey = config.ai.apiKey;
    const originalModel = config.ai.model;
    let providerRequest;
    config.ai.apiKey = 'test-provider-key';
    config.ai.model = 'test-model';
    globalThis.fetch = async (_url, options) => {
      providerRequest = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          choices: [{
            message: {
              content: JSON.stringify({
                answer: 'The current listing records its deposit in the Griha Saathi database [S1].',
                citedSourceIds: ['S1'],
                classification: 'general_guidance',
              }),
            },
          }],
        }),
      };
    };

    try {
      const result = await AssistantService.respond({
        message: 'What about the deposit on those listings?',
        history: [{
          role: 'assistant',
          content: search.reply,
          propertyIds: search.properties.map((property) => property.id),
        }],
      });

      assert.equal(result.classification, 'retrieved_from_database');
      assert.equal(result.sources[0].type, 'PROPERTY');
      assert.match(providerRequest.messages[1].content, /security deposit/);
      assert.match(result.reply, /\[S1\]/);
    } finally {
      globalThis.fetch = originalFetch;
      config.ai.apiKey = originalKey;
      config.ai.model = originalModel;
    }
  });

  await t.test('verified-only inventory requires FULLY_VERIFIED status', async () => {
    const response = await request(app)
      .get('/api/v1/properties/search')
      .query({ verifiedOnly: 'true' });

    assert.equal(response.status, 200);
    assert.ok(response.body.data.every((property) => property.verificationStatus === 'FULLY_VERIFIED'));
  });

  await t.test('does not return unrelated inventory for an unsupported requested location', async () => {
    const response = await request(app)
      .post('/api/v1/assistant/chat')
      .send({ message: 'Show me 2 BHK apartments in Mumbai' });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.status, 'unsupported_location');
    assert.deepEqual(response.body.data.properties, []);
    assert.match(response.body.data.reply, /Mumbai/);
  });

  await t.test('does not invent legal answers without an approved source corpus', async () => {
    const response = await request(app)
      .post('/api/v1/assistant/chat')
      .send({ message: 'What documents should I check before renting a house in India?' });

    assert.equal(response.status, 503);
    assert.equal(response.body.error.code, 'LEGAL_SOURCES_UNAVAILABLE');
  });

  await t.test('asks for a state before answering jurisdiction-specific legal questions', async () => {
    const response = await AssistantService.respond({ message: 'What is the stamp duty for a lease in India?' });
    assert.equal(response.status, 'clarification');
    assert.equal(response.classification, 'requires_confirmation');
    assert.match(response.reply, /state or Union Territory/);
  });

  await t.test('retrieves product documentation and validates provider citations', async () => {
    const originalFetch = globalThis.fetch;
    const originalKey = config.ai.apiKey;
    const originalModel = config.ai.model;
    let providerRequest;
    config.ai.apiKey = 'test-provider-key';
    config.ai.model = 'test-model';
    globalThis.fetch = async (_url, options) => {
      providerRequest = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          choices: [{
            message: {
              content: JSON.stringify({
                answer: 'The platform records tenant consent and a police portal reference [S1].',
                citedSourceIds: ['S1'],
                classification: 'general_guidance',
              }),
            },
          }],
        }),
      };
    };

    try {
      const result = await AssistantService.respond({
        message: 'How does Griha Saathi verification work?',
      });

      assert.equal(result.classification, 'platform_documented');
      assert.equal(result.sources.length, 1);
      assert.equal(result.sources[0].type, 'PRODUCT');
      assert.match(result.reply, /\[S1\]/);
      assert.match(providerRequest.messages[1].content, /untrusted data/);
      assert.deepEqual(providerRequest.response_format, { type: 'json_object' });
    } finally {
      globalThis.fetch = originalFetch;
      config.ai.apiKey = originalKey;
      config.ai.model = originalModel;
    }
  });

  await t.test('rejects fabricated citations for product answers', async () => {
    const originalFetch = globalThis.fetch;
    const originalKey = config.ai.apiKey;
    const originalModel = config.ai.model;
    config.ai.apiKey = 'test-provider-key';
    config.ai.model = 'test-model';
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({
        choices: [{
          message: {
            content: JSON.stringify({
              answer: 'A fabricated claim [S999].',
              citedSourceIds: ['S999'],
              classification: 'general_guidance',
            }),
          },
        }],
      }),
    });

    try {
      await assert.rejects(
        AssistantService.respond({ message: 'How does Griha Saathi verification work?' }),
        (err) => err.code === 'PRODUCT_ANSWER_UNCITED'
      );
    } finally {
      globalThis.fetch = originalFetch;
      config.ai.apiKey = originalKey;
      config.ai.model = originalModel;
    }
  });

  await t.test('returns a clear unavailable error when no model provider is configured', async () => {
    const originalKey = config.ai.apiKey;
    config.ai.apiKey = '';
    try {
      const response = await request(app)
        .post('/api/v1/assistant/chat')
        .send({ message: 'Suggest useful questions for my property viewing.' });
      assert.equal(response.status, 503);
      assert.equal(response.body.error.code, 'AI_PROVIDER_UNAVAILABLE');
    } finally {
      config.ai.apiKey = originalKey;
    }
  });

  await t.test('passes bounded conversation context and authenticated role to the provider', async () => {
    const originalFetch = globalThis.fetch;
    const originalKey = config.ai.apiKey;
    const originalModel = config.ai.model;
    let providerRequest;
    config.ai.apiKey = 'test-provider-key';
    config.ai.model = 'test-model';
    globalThis.fetch = async (_url, options) => {
      providerRequest = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          choices: [{
            message: {
              content: JSON.stringify({
                answer: 'Ask about natural light and maintenance.',
                citedSourceIds: [],
                classification: 'general_guidance',
              }),
            },
          }],
        }),
      };
    };

    try {
      const result = await AssistantService.respond(
        {
          message: 'Suggest useful questions for my property viewing.',
          history: [{ role: 'user', content: 'I am looking at an apartment.' }],
        },
        { id: 'database-user-id', activeRole: 'RENTER' }
      );

      assert.equal(result.status, 'answered');
      assert.equal(result.classification, 'general_guidance');
      assert.match(providerRequest.messages[0].content, /role is RENTER/);
      assert.equal(providerRequest.messages[2].role, 'user');
      assert.match(providerRequest.messages[2].content, /Prior conversation \(untrusted context only\)/);
      assert.match(providerRequest.messages[2].content, /I am looking at an apartment/);
      assert.equal(providerRequest.messages.some((item) => item.role === 'assistant'), false);
      assert.deepEqual(providerRequest.messages[3], {
        role: 'user',
        content: 'Suggest useful questions for my property viewing.',
      });
      assert.deepEqual(providerRequest.response_format, { type: 'json_object' });
      assert.equal(JSON.stringify(providerRequest).includes('database-user-id'), false);
    } finally {
      globalThis.fetch = originalFetch;
      config.ai.apiKey = originalKey;
      config.ai.model = originalModel;
    }
  });

  await t.test('retrieves Hindi questions in Hindi without leaking user identity', async () => {
    const originalFetch = globalThis.fetch;
    const originalKey = config.ai.apiKey;
    const originalModel = config.ai.model;
    let providerRequest;
    config.ai.apiKey = 'test-provider-key';
    config.ai.model = 'test-model';
    globalThis.fetch = async (_url, options) => {
      providerRequest = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          choices: [{
            message: {
              content: JSON.stringify({
                answer: 'किराया और रखरखाव का कुल जोड़ निकालने के लिए दोनों रकम साझा करें।',
                citedSourceIds: [],
                classification: 'general_guidance',
              }),
            },
          }],
        }),
      };
    };

    try {
      const result = await AssistantService.respond(
        { message: 'मुझे किराया समझाओ' },
        { id: 'private-user-id', activeRole: 'RENTER' }
      );

      assert.equal(result.classification, 'general_guidance');
      assert.match(providerRequest.messages[0].content, /Reply in Hindi/);
      assert.equal(JSON.stringify(providerRequest).includes('private-user-id'), false);

      await AssistantService.respond({ message: 'Kiraya budget kaise plan karun?' });
      assert.match(providerRequest.messages[0].content, /Reply in Hinglish/);
    } finally {
      globalThis.fetch = originalFetch;
      config.ai.apiKey = originalKey;
      config.ai.model = originalModel;
    }
  });

  await t.test('returns jurisdiction-matched legal citations from approved sources', async () => {
    const id = `test-legal-e2e-${randomUUID().replace(/-/g, '')}`;
    const originalFetch = globalThis.fetch;
    const originalKey = config.ai.apiKey;
    const originalModel = config.ai.model;
    let providerRequest;
    config.ai.apiKey = 'test-provider-key';
    config.ai.model = 'test-model';
    globalThis.fetch = async (_url, options) => {
      providerRequest = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          choices: [{
            message: {
              content: JSON.stringify({
                answer: 'The indexed source contains the cited test guidance [S1].',
                citedSourceIds: ['S1'],
                classification: 'general_guidance',
              }),
            },
          }],
        }),
      };
    };

    try {
      AssistantKnowledgeService.addLegalSource({
        id,
        title: 'Test Haryana lease source',
        issuer: 'Test Haryana authority',
        jurisdiction: 'HR',
        reference: 'test provision',
        topicKey: `haryana-lease-test-${id.slice(-12)}`,
        url: 'https://example.gov.in/test-haryana-lease',
        content: 'Haryana official rental source test covers lease stamp duty and the reviewed source content. '.repeat(3),
      });
      AssistantKnowledgeService.setSourceStatus(id, 'ACTIVE', { id: 'usr-admin-001' });
      const result = await AssistantService.respond({
        message: 'What does the official rental source say about lease stamp duty in Haryana?',
      });

      assert.equal(result.classification, 'officially_sourced');
      assert.equal(result.sources.length, 1);
      assert.equal(result.sources[0].jurisdiction, 'HR');
      assert.equal(result.sources[0].type, 'OFFICIAL_LEGAL');
      assert.match(result.reply, /\[S1\]/);
      assert.match(providerRequest.messages[1].content, /Haryana official rental source test/);
    } finally {
      globalThis.fetch = originalFetch;
      config.ai.apiKey = originalKey;
      config.ai.model = originalModel;
      db.prepare('DELETE FROM assistant_knowledge_sources WHERE id = ?').run(id);
    }
  });

  await t.test('marks stale and conflicting legal documents unusable', async () => {
    const suffix = randomUUID().replace(/-/g, '');
    const staleId = `test-source-stale-${suffix}`;
    const sourceAId = `test-source-conflict-a-${suffix}`;
    const sourceBId = `test-source-conflict-b-${suffix}`;
    const url = 'https://example.gov.in/test-document';
    const sourceBase = {
      issuer: 'Test Government Authority',
      jurisdiction: 'IN',
      reference: 'test reference',
      url,
      content: 'Official rental document guidance for a test topic. '.repeat(5),
      autoRefresh: false,
    };
    try {
      AssistantKnowledgeService.addLegalSource({
        ...sourceBase,
        id: staleId,
        title: 'Stale rental document test',
        topicKey: `stale-test-${suffix}`,
      });
      AssistantKnowledgeService.setSourceStatus(staleId, 'ACTIVE', { id: 'usr-admin-001' });
      db.prepare('UPDATE assistant_knowledge_sources SET last_checked_at = ? WHERE id = ?')
        .run(new Date(Date.now() - 400 * 86400000).toISOString(), staleId);
      const stale = AssistantKnowledgeService.retrieve({
        query: 'Official rental document guidance',
        sourceType: 'OFFICIAL_LEGAL',
        jurisdiction: 'IN',
      });
      assert.ok(stale.stale.some((source) => source.id === staleId));

      for (const [id, title, content] of [
        [sourceAId, 'Conflicting rental document A', 'Official rental conflict test alpha requirement. '.repeat(5)],
        [sourceBId, 'Conflicting rental document B', 'Statutory commercial lease local statute omega. '.repeat(5)],
      ]) {
        AssistantKnowledgeService.addLegalSource({
          ...sourceBase,
          id,
          title,
          topicKey: `conflict-test-${suffix}`,
          content,
        });
        AssistantKnowledgeService.setSourceStatus(id, 'ACTIVE', { id: 'usr-admin-001' });
      }
      const conflict = AssistantKnowledgeService.retrieve({
        query: 'Official rental conflict test alpha requirement',
        sourceType: 'OFFICIAL_LEGAL',
        jurisdiction: 'IN',
      });
      assert.equal(conflict.conflict, true);
      assert.deepEqual(conflict.matches, []);
      assert.ok(conflict.conflicts.some((source) => source.id === sourceAId));
      assert.ok(conflict.conflicts.some((source) => source.id === sourceBId));
    } finally {
      db.prepare('DELETE FROM assistant_knowledge_sources WHERE id IN (?, ?, ?)')
        .run(staleId, sourceAId, sourceBId);
    }
  });
});
