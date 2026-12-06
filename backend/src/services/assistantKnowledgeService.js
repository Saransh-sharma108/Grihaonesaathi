import { createHash, randomUUID } from 'crypto';
import db from '../db/database.js';
import { PRODUCT_KNOWLEDGE } from '../knowledge/productKnowledge.js';
import logger from '../utils/logger.js';

const LEGAL_MAX_AGE_DAYS = 365;
const MAX_SOURCE_BYTES = 1_000_000;
const MAX_RETRIEVAL_CHUNKS = 500;
const STOP_WORDS = new Set([
  'about', 'after', 'also', 'are', 'can', 'could', 'does', 'for', 'from', 'have',
  'how', 'into', 'is', 'its', 'me', 'more', 'my', 'please', 'should', 'that',
  'the', 'their', 'them', 'there', 'this', 'what', 'when', 'where', 'which',
  'who', 'will', 'with', 'would', 'you', 'your', 'के', 'का', 'की', 'में', 'से',
  'और', 'क्या', 'कैसे', 'है', 'हैं', 'को', 'पर',
]);
const QUERY_SYNONYMS = {
  kiraya: ['rent'],
  kirayedar: ['tenant', 'renter'],
  malik: ['landlord', 'owner'],
  makaan: ['house', 'property'],
  ghar: ['home', 'property'],
  dastaavez: ['documents'],
  dastavez: ['documents'],
  kanoon: ['law'],
  kanooni: ['legal'],
  adhikar: ['rights'],
  samjhauta: ['agreement'],
  kiraaya: ['rent'],
  किराया: ['rent'],
  किरायेदार: ['tenant', 'renter'],
  मकान: ['house', 'property'],
  घर: ['home', 'property'],
  मालिक: ['landlord', 'owner'],
  दस्तावेज: ['documents'],
  कानून: ['law'],
  कानूनी: ['legal'],
  अधिकार: ['rights'],
  समझौता: ['agreement'],
  जमा: ['deposit'],
  सुरक्षा: ['security'],
};

function hashContent(content) {
  return createHash('sha256').update(content, 'utf8').digest('hex');
}

function normalizeContent(content) {
  return String(content)
    .replace(/\u0000/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function chunkContent(content) {
  const chunks = [];
  let start = 0;
  while (start < content.length) {
    let end = Math.min(start + 1200, content.length);
    if (end < content.length) {
      const boundary = content.lastIndexOf(' ', end);
      if (boundary > start + 700) end = boundary;
    }
    const chunk = content.slice(start, end).trim();
    if (chunk) chunks.push(chunk);
    if (end >= content.length) break;
    start = Math.max(start + 1, end - 160);
  }
  return chunks;
}

function termsFor(text) {
  return normalizeContent(text)
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .match(/[\p{L}\p{N}]{2,}/gu)
    ?.filter((term) => !STOP_WORDS.has(term)) || [];
}

function queryTermsFor(text) {
  const terms = termsFor(text);
  return [...new Set([
    ...terms,
    ...terms.flatMap((term) => QUERY_SYNONYMS[term] || []),
  ])];
}

function scoreChunk(queryTerms, row) {
  const text = termsFor(`${row.title} ${row.reference || ''} ${row.content}`).join(' ');
  const titleTerms = new Set(termsFor(row.title));
  const counts = new Map();
  for (const term of termsFor(text)) counts.set(term, (counts.get(term) || 0) + 1);
  let score = 0;
  for (const term of queryTerms) {
    score += Math.min(counts.get(term) || 0, 3) + (titleTerms.has(term) ? 2 : 0);
  }
  return score;
}

function getFreshness(row, now = Date.now()) {
  if (row.status !== 'ACTIVE') return row.status.toLowerCase();
  if (row.source_type === 'PRODUCT') return 'current';
  const lastCheckedAt = Date.parse(row.last_checked_at || '');
  const expiresAt = Date.parse(row.expires_at || '');
  if (!Number.isFinite(lastCheckedAt) || now - lastCheckedAt > LEGAL_MAX_AGE_DAYS * 86400000) return 'stale';
  if (Number.isFinite(expiresAt) && expiresAt <= now) return 'stale';
  return 'current';
}

function sourceMetadata(row) {
  return {
    id: row.id,
    type: row.source_type,
    title: row.title,
    issuer: row.issuer,
    jurisdiction: row.jurisdiction,
    reference: row.reference || null,
    url: row.source_url || null,
    publishedAt: row.published_at || null,
    lastCheckedAt: row.last_checked_at || null,
    freshness: getFreshness(row),
  };
}

function isOfficialUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  const host = url.hostname.toLowerCase();
  const governmentHost = host.endsWith('.gov.in') || host.endsWith('.nic.in');
  return url.protocol === 'https:' && governmentHost && !url.username && !url.password;
}

function chunkInsertRows(sourceId, content) {
  return chunkContent(content).map((chunk, index) => ({
    id: randomUUID(),
    sourceId,
    index,
    content: chunk,
  }));
}

function insertChunks(sourceId, content) {
  const insert = db.prepare(`
    INSERT INTO assistant_knowledge_chunks (id, source_id, chunk_index, content)
    VALUES (?, ?, ?, ?)
  `);
  for (const chunk of chunkInsertRows(sourceId, content)) {
    insert.run(chunk.id, chunk.sourceId, chunk.index, chunk.content);
  }
}

function nextRefreshTime(intervalDays, now = new Date()) {
  return new Date(now.getTime() + intervalDays * 86400000).toISOString();
}

function writeSyncRun(sourceId, status, startedAt, errorCode = null, contentHash = null) {
  db.prepare(`
    INSERT INTO assistant_knowledge_sync_runs
      (id, source_id, status, started_at, completed_at, error_code, content_sha256)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(randomUUID(), sourceId, status, startedAt, new Date().toISOString(), errorCode, contentHash);
}

function decodeHtml(html) {
  return normalizeContent(
    html
      .replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;|&#160;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;|&#34;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&#(\d+);/g, (_match, code) => String.fromCodePoint(Number(code)))
      .replace(/&#x([0-9a-f]+);/gi, (_match, code) => String.fromCodePoint(parseInt(code, 16)))
  );
}

async function readBoundedBody(response) {
  const declaredLength = Number(response.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_SOURCE_BYTES) {
    throw Object.assign(new Error('Source document exceeds the configured size limit.'), { code: 'SOURCE_TOO_LARGE' });
  }
  if (!response.body?.getReader) {
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength > MAX_SOURCE_BYTES) {
      throw Object.assign(new Error('Source document exceeds the configured size limit.'), { code: 'SOURCE_TOO_LARGE' });
    }
    return buffer.toString('utf8');
  }

  const reader = response.body.getReader();
  const chunks = [];
  let bytesRead = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytesRead += value.byteLength;
    if (bytesRead > MAX_SOURCE_BYTES) {
      await reader.cancel();
      throw Object.assign(new Error('Source document exceeds the configured size limit.'), { code: 'SOURCE_TOO_LARGE' });
    }
    chunks.push(Buffer.from(value));
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function fetchOfficialText(url) {
  if (!isOfficialUrl(url)) {
    throw Object.assign(new Error('Only HTTPS URLs hosted on .gov.in or .nic.in domains may be refreshed.'), {
      code: 'UNAPPROVED_SOURCE_HOST',
    });
  }
  const response = await fetch(url, {
    headers: { Accept: 'text/html, text/plain;q=0.9' },
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw Object.assign(new Error('Official source returned an unsuccessful HTTP response.'), {
      code: `HTTP_${response.status}`,
    });
  }
  const contentType = response.headers.get('content-type')?.toLowerCase() || '';
  if (!contentType.includes('text/html') && !contentType.includes('text/plain')) {
    throw Object.assign(new Error('Only HTML or plain-text source documents can be refreshed automatically.'), {
      code: 'UNSUPPORTED_SOURCE_FORMAT',
    });
  }
  const body = await readBoundedBody(response);
  const content = contentType.includes('text/html') ? decodeHtml(body) : normalizeContent(body);
  if (content.length < 100) {
    throw Object.assign(new Error('Official source returned too little readable text.'), { code: 'EMPTY_SOURCE_TEXT' });
  }
  return content;
}

export class AssistantKnowledgeService {
  static seedProductSources() {
    const now = new Date().toISOString();
    const upsertSource = db.prepare(`
      INSERT INTO assistant_knowledge_sources (
        id, source_type, title, issuer, jurisdiction, reference, source_url, topic_key,
        published_at, last_checked_at, expires_at, status, content_sha256, auto_refresh,
        refresh_interval_days, next_refresh_at, supersedes_source_id, reviewed_at,
        created_at, updated_at
      ) VALUES (?, 'PRODUCT', ?, ?, ?, ?, NULL, ?, NULL, ?, NULL, 'ACTIVE', ?, 0, 365, NULL, NULL, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        issuer = excluded.issuer,
        jurisdiction = excluded.jurisdiction,
        reference = excluded.reference,
        topic_key = excluded.topic_key,
        last_checked_at = excluded.last_checked_at,
        status = 'ACTIVE',
        content_sha256 = excluded.content_sha256,
        reviewed_at = excluded.reviewed_at,
        updated_at = excluded.updated_at
    `);
    const replaceChunks = db.transaction((source) => {
      const content = normalizeContent(source.content);
      upsertSource.run(
        source.id,
        source.title,
        source.issuer,
        source.jurisdiction,
        source.reference,
        source.topicKey,
        now,
        hashContent(content),
        now,
        now,
        now
      );
      db.prepare('DELETE FROM assistant_knowledge_chunks WHERE source_id = ?').run(source.id);
      insertChunks(source.id, content);
    });

    for (const source of PRODUCT_KNOWLEDGE) replaceChunks(source);
  }

  static retrieve({ query, sourceType, jurisdiction = null, limit = 5 }) {
    const rows = db.prepare(`
      SELECT s.*, c.id AS chunk_id, c.content
      FROM assistant_knowledge_sources s
      JOIN assistant_knowledge_chunks c ON c.source_id = s.id
      WHERE s.source_type = ?
        AND s.status IN ('ACTIVE', 'STALE')
        AND (? IS NULL OR s.jurisdiction IN (?, 'IN'))
      ORDER BY s.updated_at DESC, c.chunk_index ASC
      LIMIT ?
    `).all(sourceType, jurisdiction, jurisdiction, MAX_RETRIEVAL_CHUNKS + 1);
    const queryTerms = queryTermsFor(query);
    if (!queryTerms.length) {
      return { matches: [], stale: [], conflict: false, conflicts: [], incomplete: false };
    }
    if (rows.length > MAX_RETRIEVAL_CHUNKS) {
      logger.warn('Assistant knowledge retrieval exceeded its chunk limit', {
        sourceType,
        jurisdiction,
        chunkLimit: MAX_RETRIEVAL_CHUNKS,
      });
      return {
        matches: [],
        stale: [],
        conflict: false,
        conflicts: [],
        incomplete: true,
      };
    }

    const scored = rows
      .map((row) => ({ row, score: scoreChunk(queryTerms, row), freshness: getFreshness(row) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.row.title.localeCompare(b.row.title));
    const fresh = scored.filter((entry) => entry.freshness === 'current');
    const stale = scored.filter((entry) => entry.freshness === 'stale');

    const supersededIds = new Set(
      fresh.map(({ row }) => row.supersedes_source_id).filter(Boolean)
    );
    const candidates = fresh.filter(({ row }) => !supersededIds.has(row.id));
    const matchedTopics = new Map();
    for (const { row } of candidates) {
      if (!row.topic_key) continue;
      matchedTopics.set(`${row.jurisdiction}\u0000${row.topic_key}`, {
        jurisdiction: row.jurisdiction,
        topicKey: row.topic_key,
      });
    }
    const conflictingSources = new Map();
    const sourcesForTopic = db.prepare(`
      SELECT * FROM assistant_knowledge_sources
      WHERE source_type = ? AND jurisdiction = ? AND topic_key = ? AND status = 'ACTIVE'
    `);
    for (const { jurisdiction: topicJurisdiction, topicKey } of matchedTopics.values()) {
      const currentSources = sourcesForTopic.all(sourceType, topicJurisdiction, topicKey)
        .filter((source) => getFreshness(source) === 'current');
      if (new Set(currentSources.map((source) => source.content_sha256)).size > 1) {
        for (const source of currentSources) conflictingSources.set(source.id, sourceMetadata(source));
      }
    }
    const conflict = conflictingSources.size > 0;
    const conflicts = [...conflictingSources.values()];
    const matches = conflict
      ? []
      : candidates.slice(0, limit).map(({ row, score }) => ({
          ...sourceMetadata(row),
          score,
          excerpt: row.content,
        }));
    if (!matches.length) {
      logger.warn('Assistant knowledge retrieval found no usable matching source', {
        sourceType,
        jurisdiction,
        staleSourceCount: stale.length,
        conflictingSources: conflict,
      });
    }

    return {
      matches,
      stale: stale.slice(0, limit).map(({ row }) => sourceMetadata(row)),
      conflict,
      conflicts,
      incomplete: false,
    };
  }

  static listActiveSources() {
    return db.prepare(`
      SELECT * FROM assistant_knowledge_sources
      WHERE status = 'ACTIVE'
      ORDER BY source_type, jurisdiction, title
    `).all().map(sourceMetadata);
  }

  static listAllSources() {
    return db.prepare(`
      SELECT * FROM assistant_knowledge_sources
      ORDER BY source_type, jurisdiction, title
    `).all().map((row) => ({
      ...sourceMetadata(row),
      status: row.status,
      topicKey: row.topic_key,
      autoRefresh: Boolean(row.auto_refresh),
      refreshIntervalDays: row.refresh_interval_days,
      nextRefreshAt: row.next_refresh_at,
      lastSyncError: row.last_sync_error || null,
      reviewedAt: row.reviewed_at || null,
    }));
  }

  static getPublicSource(id) {
    const row = db.prepare(`
      SELECT * FROM assistant_knowledge_sources
      WHERE id = ? AND status = 'ACTIVE'
    `).get(id);
    if (!row) return null;
    const chunks = db.prepare(`
      SELECT content FROM assistant_knowledge_chunks
      WHERE source_id = ? ORDER BY chunk_index ASC LIMIT 2
    `).all(id);
    return {
      ...sourceMetadata(row),
      excerpts: chunks.map((chunk) => chunk.content),
    };
  }

  static addLegalSource(source) {
    if (!isOfficialUrl(source.url)) {
      const error = new Error('Legal sources must use HTTPS on an approved .gov.in or .nic.in host.');
      error.code = 'UNAPPROVED_SOURCE_HOST';
      error.statusCode = 400;
      throw error;
    }
    const content = normalizeContent(source.content);
    const now = new Date().toISOString();
    const contentHash = hashContent(content);
    const expiresAt = source.expiresAt || nextRefreshTime(source.refreshIntervalDays || 90);
    const nextRefreshAt = source.autoRefresh
      ? nextRefreshTime(source.refreshIntervalDays || 90)
      : null;
    const chunks = chunkInsertRows(source.id, content);

    const tx = db.transaction(() => {
      db.prepare(`
        INSERT INTO assistant_knowledge_sources (
          id, source_type, title, issuer, jurisdiction, reference, source_url, topic_key,
          published_at, last_checked_at, expires_at, status, content_sha256, auto_refresh,
          refresh_interval_days, next_refresh_at, supersedes_source_id, created_at, updated_at
        ) VALUES (?, 'OFFICIAL_LEGAL', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_REVIEW', ?, ?, ?, ?, ?, ?, ?)
      `).run(
        source.id, source.title, source.issuer, source.jurisdiction, source.reference || null,
        source.url, source.topicKey, source.publishedAt || null, now, expiresAt, contentHash,
        source.autoRefresh ? 1 : 0, source.refreshIntervalDays || 90, nextRefreshAt,
        source.supersedesSourceId || null, now, now
      );
      const insert = db.prepare(`
        INSERT INTO assistant_knowledge_chunks (id, source_id, chunk_index, content)
        VALUES (?, ?, ?, ?)
      `);
      for (const chunk of chunks) insert.run(chunk.id, chunk.sourceId, chunk.index, chunk.content);
    });
    tx();
    return this.listAllSources().find((item) => item.id === source.id);
  }

  static setSourceStatus(id, status, adminUser) {
    const source = db.prepare('SELECT * FROM assistant_knowledge_sources WHERE id = ?').get(id);
    if (!source) return null;
    if (status === 'ACTIVE' && source.source_type === 'OFFICIAL_LEGAL') {
      if (!isOfficialUrl(source.source_url) || !source.last_checked_at) {
        const error = new Error('The legal source must have a checked official URL before approval.');
        error.code = 'SOURCE_APPROVAL_REQUIREMENTS';
        error.statusCode = 400;
        throw error;
      }
      if (Date.parse(source.expires_at || '') <= Date.now()) {
        const error = new Error('The legal source is expired. Refresh and review it before approval.');
        error.code = 'SOURCE_EXPIRED';
        error.statusCode = 400;
        throw error;
      }
    }
    const now = new Date().toISOString();
    const tx = db.transaction(() => {
      db.prepare(`
        UPDATE assistant_knowledge_sources
        SET status = ?, reviewed_by = ?, reviewed_at = ?, last_sync_error = NULL, updated_at = ?
        WHERE id = ?
      `).run(status, adminUser?.id || null, status === 'ACTIVE' ? now : source.reviewed_at, now, id);
      if (status === 'ACTIVE' && source.supersedes_source_id) {
        db.prepare(`
          UPDATE assistant_knowledge_sources SET status = 'SUPERSEDED', updated_at = ?
          WHERE id = ? AND status = 'ACTIVE'
        `).run(now, source.supersedes_source_id);
      }
    });
    tx();
    return this.listAllSources().find((item) => item.id === id);
  }

  static getSyncRuns(id, limit = 25) {
    return db.prepare(`
      SELECT id, source_id AS sourceId, status, started_at AS startedAt,
             completed_at AS completedAt, error_code AS errorCode, content_sha256 AS contentSha256
      FROM assistant_knowledge_sync_runs
      WHERE source_id = ?
      ORDER BY started_at DESC LIMIT ?
    `).all(id, limit);
  }

  static async refreshSource(id) {
    const source = db.prepare(`
      SELECT * FROM assistant_knowledge_sources
      WHERE id = ? AND source_type = 'OFFICIAL_LEGAL'
    `).get(id);
    if (!source) {
      const error = new Error('Legal source not found.');
      error.code = 'SOURCE_NOT_FOUND';
      error.statusCode = 404;
      throw error;
    }
    if (!source.auto_refresh) {
      const error = new Error('Automatic refresh is disabled for this source.');
      error.code = 'SOURCE_REFRESH_DISABLED';
      error.statusCode = 409;
      throw error;
    }

    const startedAt = new Date().toISOString();
    try {
      const content = await fetchOfficialText(source.source_url);
      const contentHash = hashContent(content);
      const now = new Date().toISOString();
      if (contentHash === source.content_sha256) {
        const nextRefreshAt = nextRefreshTime(source.refresh_interval_days);
        db.prepare(`
          UPDATE assistant_knowledge_sources
          SET last_checked_at = ?, expires_at = ?, next_refresh_at = ?,
              last_sync_error = NULL, updated_at = ?
          WHERE id = ?
        `).run(now, nextRefreshAt, nextRefreshAt, now, id);
        writeSyncRun(id, 'UNCHANGED', startedAt, null, contentHash);
        return { status: 'UNCHANGED', sourceId: id, nextRefreshAt };
      }

      const nextId = `${source.id.slice(0, 70)}-${contentHash.slice(0, 12)}`;
      const nextSource = {
        id: nextId,
        title: source.title,
        issuer: source.issuer,
        jurisdiction: source.jurisdiction,
        reference: source.reference,
        url: source.source_url,
        topicKey: source.topic_key,
        publishedAt: source.published_at,
        content,
        autoRefresh: true,
        refreshIntervalDays: source.refresh_interval_days,
        supersedesSourceId: source.id,
      };
      const inserted = this.addLegalSource(nextSource);
      const tx = db.transaction(() => {
        db.prepare(`
          UPDATE assistant_knowledge_sources
          SET status = 'SUPERSEDED', next_refresh_at = NULL, updated_at = ?
          WHERE id = ?
        `).run(now, id);
        writeSyncRun(id, 'CHANGED_PENDING_REVIEW', startedAt, null, contentHash);
      });
      tx();
      return { status: 'CHANGED_PENDING_REVIEW', sourceId: inserted.id, supersedesSourceId: id };
    } catch (err) {
      const now = new Date().toISOString();
      const errorCode = err.code || 'SOURCE_REFRESH_FAILED';
      db.prepare(`
        UPDATE assistant_knowledge_sources
        SET status = 'STALE', last_sync_error = ?, next_refresh_at = ?, updated_at = ?
        WHERE id = ?
      `).run(errorCode, nextRefreshTime(source.refresh_interval_days), now, id);
      writeSyncRun(id, 'FAILED', startedAt, errorCode, null);
      logger.warn('Assistant legal source refresh failed', { sourceId: id, errorCode });
      throw err;
    }
  }

  static async refreshDueSources() {
    const now = new Date().toISOString();
    const sources = db.prepare(`
      SELECT id FROM assistant_knowledge_sources
      WHERE source_type = 'OFFICIAL_LEGAL'
        AND status = 'ACTIVE'
        AND auto_refresh = 1
        AND next_refresh_at IS NOT NULL
        AND next_refresh_at <= ?
    `).all(now);
    const results = [];
    for (const { id } of sources) {
      try {
        results.push(await this.refreshSource(id));
      } catch {
        results.push({ sourceId: id, status: 'FAILED' });
      }
    }
    return results;
  }

  static startRefreshScheduler(intervalMs = 6 * 60 * 60 * 1000) {
    const timer = setInterval(() => {
      this.refreshDueSources().catch((err) => {
        logger.warn('Assistant source scheduler failed', { error: err.name });
      });
    }, intervalMs);
    timer.unref();
    return timer;
  }
}

export default AssistantKnowledgeService;
