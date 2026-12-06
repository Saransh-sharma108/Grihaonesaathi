// Griha Saathi — Background Synchronization Engine
// Orchestrates automated sync intervals, exponential backoff retries, and job queue persistence

import db from '../../../db/database.js';
import { v4 as uuidv4 } from 'uuid';
import PermissionCheckService from '../services/permission-check.service.js';
import IngestionService from '../services/ingestion.service.js';
import AvailabilityService from '../services/availability.service.js';
import LandlordConnector from '../connectors/landlord.connector.js';
import PartnerFeedConnector from '../connectors/partner-feed.connector.js';
import AuthorizedBrokerConnector from '../connectors/authorized-broker.connector.js';
import HousingBoardConnector from '../connectors/housing-board.connector.js';
import NinetyNineAcresConnector from '../connectors/ninety-nine-acres.connector.js';
import MagicbricksConnector from '../connectors/magicbricks.connector.js';
import HousingConnector from '../connectors/housing.connector.js';
import NoBrokerConnector from '../connectors/nobroker.connector.js';
import SquareYardsConnector from '../connectors/squareyards.connector.js';
import NestAwayConnector from '../connectors/nestaway.connector.js';
import MakaanConnector from '../connectors/makaan.connector.js';
import RealEstateIndiaConnector from '../connectors/realestateindia.connector.js';
import CommonFloorConnector from '../connectors/commonfloor.connector.js';
import PropTigerConnector from '../connectors/proptiger.connector.js';
import PropertyManagementConnector from '../connectors/property-management.connector.js';
import DeveloperInventoryConnector from '../connectors/developer-inventory.connector.js';

export class SyncEngine {
  constructor() {
    this.isRunning = false;
    this.intervalHandle = null;
    this.connectors = new Map([
      ['direct_landlord', new LandlordConnector()],
      ['partner_feed', new PartnerFeedConnector()],
      ['authorized_broker', new AuthorizedBrokerConnector()],
      ['housing_board', new HousingBoardConnector()],
      ['property_management', new PropertyManagementConnector()],
      ['developer_inventory', new DeveloperInventoryConnector()],
      ['99acres', new NinetyNineAcresConnector()],
      ['magicbricks', new MagicbricksConnector()],
      ['housing', new HousingConnector()],
      ['nobroker', new NoBrokerConnector()],
      ['squareyards', new SquareYardsConnector()],
      ['nestaway', new NestAwayConnector()],
      ['makaan', new MakaanConnector()],
      ['realestateindia', new RealEstateIndiaConnector()],
      ['commonfloor', new CommonFloorConnector()],
      ['proptiger', new PropTigerConnector()],
    ]);
  }

  /**
   * Starts background recurring job runner
   */
  start(intervalMs = 60000) {
    if (this.isRunning) return;
    this.isRunning = true;

    // Check queued jobs, scheduled periodic feeds, and stale listings every interval
    this.intervalHandle = setInterval(async () => {
      try {
        await this.evaluateScheduledRefresh();
        await this.processNextQueuedJob();
        AvailabilityService.evaluateStaleListings();
      } catch (err) {
        console.error('[SyncEngine] Background processing tick error:', err);
      }
    }, intervalMs);

    // Initial pass on start
    this.processNextQueuedJob().catch(() => {});
  }

  /**
   * Queues periodic refresh jobs for approved active sources whose sync interval has elapsed.
   */
  async evaluateScheduledRefresh() {
    const approvedSources = db.prepare(`
      SELECT s.id, s.name, s.sync_frequency_minutes
      FROM property_sources s
      JOIN data_source_permissions p ON s.id = p.source_id
      WHERE s.is_active = 1 AND p.permission_status = 'APPROVED'
        AND s.name IN ('partner_feed', 'housing_board')
    `).all();

    for (const src of approvedSources) {
      const pending = db.prepare(`
        SELECT id FROM data_sync_jobs WHERE source_id = ? AND status IN ('QUEUED', 'RUNNING')
      `).get(src.id);
      if (pending) continue;

      const lastLog = db.prepare(`
        SELECT executed_at FROM ingestion_logs WHERE source_id = ? ORDER BY executed_at DESC LIMIT 1
      `).get(src.id);

      const freqMs = (src.sync_frequency_minutes || 720) * 60 * 1000;
      const lastMs = lastLog ? new Date(lastLog.executed_at).getTime() : 0;

      if (Date.now() - lastMs >= freqMs) {
        await this.queueSyncJob(src.id, 'SCHEDULED_PERIODIC_REFRESH').catch(() => {});
      }
    }
  }

  /**
   * Graceful stop
   */
  stop() {
    if (this.intervalHandle) {
      clearInterval(this.intervalHandle);
      this.intervalHandle = null;
    }
    this.isRunning = false;
  }

  /**
   * Enqueues a sync job for an approved source
   */
  async queueSyncJob(sourceIdOrName, jobType = 'INCREMENTAL_SYNC') {
    const permCheck = PermissionCheckService.isIngestionPermitted(sourceIdOrName);
    const source = db.prepare('SELECT id, name, display_name FROM property_sources WHERE id = ? OR name = ?').get(sourceIdOrName, sourceIdOrName);

    if (!source) {
      throw new Error(`Source '${sourceIdOrName}' not found in registry.`);
    }

    if (!permCheck.allowed) {
      throw new Error(`Cannot queue sync job: ${permCheck.reason}`);
    }

    const jobId = uuidv4();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO data_sync_jobs (
        id, source_id, job_type, status, scheduled_at, retry_count, max_retries, backoff_seconds, metrics, created_at, updated_at
      ) VALUES (?, ?, ?, 'QUEUED', ?, 0, 3, 60, '{}', ?, ?)
    `).run(jobId, source.id, jobType, now, now, now);

    return this.getJobById(jobId);
  }

  /**
   * Immediately runs a synchronous sync job (e.g. triggered manually by Admin)
   */
  async runSyncJobNow(sourceIdOrName, options = {}, actor = null) {
    const permCheck = PermissionCheckService.isIngestionPermitted(sourceIdOrName);
    const source = db.prepare('SELECT id, name, display_name FROM property_sources WHERE id = ? OR name = ?').get(sourceIdOrName, sourceIdOrName);

    if (!source) {
      throw new Error(`Source '${sourceIdOrName}' not found in registry.`);
    }

    if (!permCheck.allowed) {
      throw new Error(`Access blocked by legal policy: ${permCheck.reason}`);
    }

    const connector = this.connectors.get(source.name);
    if (!connector) {
      throw new Error(`No connector implementation registered for source '${source.name}'.`);
    }

    const jobId = uuidv4();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO data_sync_jobs (
        id, source_id, job_type, status, scheduled_at, started_at, retry_count, max_retries, created_at, updated_at
      ) VALUES (?, ?, 'MANUAL_SYNC', 'RUNNING', ?, ?, 0, 3, ?, ?)
    `).run(jobId, source.id, now, now, now, now);

    try {
      const result = await IngestionService.ingestFromConnector(connector, { ...options, jobId }, actor);

      db.prepare(`
        UPDATE data_sync_jobs
        SET status = 'COMPLETED', completed_at = ?, metrics = ?, updated_at = ?
        WHERE id = ?
      `).run(new Date().toISOString(), JSON.stringify(result), new Date().toISOString(), jobId);

      return {
        jobId,
        status: 'COMPLETED',
        result,
      };
    } catch (err) {
      db.prepare(`
        UPDATE data_sync_jobs
        SET status = 'FAILED', completed_at = ?, error_message = ?, updated_at = ?
        WHERE id = ?
      `).run(new Date().toISOString(), err.message, new Date().toISOString(), jobId);

      throw err;
    }
  }

  /**
   * Processes the next eligible queued job with exponential backoff handling
   */
  async processNextQueuedJob() {
    const job = db.prepare(`
      SELECT j.*, s.name as source_name
      FROM data_sync_jobs j
      JOIN property_sources s ON j.source_id = s.id
      WHERE j.status = 'QUEUED' AND datetime(j.scheduled_at) <= datetime('now')
      ORDER BY j.created_at ASC
      LIMIT 1
    `).get();

    if (!job) return null;

    const now = new Date().toISOString();

    // Mark RUNNING
    db.prepare(`
      UPDATE data_sync_jobs SET status = 'RUNNING', started_at = ?, updated_at = ? WHERE id = ?
    `).run(now, now, job.id);

    try {
      const connector = this.connectors.get(job.source_name);
      if (!connector) {
        throw new Error(`Connector for '${job.source_name}' not mounted.`);
      }

      const result = await IngestionService.ingestFromConnector(connector, { jobId: job.id });

      db.prepare(`
        UPDATE data_sync_jobs
        SET status = 'COMPLETED', completed_at = ?, metrics = ?, updated_at = ?
        WHERE id = ?
      `).run(new Date().toISOString(), JSON.stringify(result), new Date().toISOString(), job.id);

      return { jobId: job.id, status: 'COMPLETED', result };
    } catch (err) {
      const nextRetry = job.retry_count + 1;
      const isFailedPermanently = nextRetry >= job.max_retries;

      if (isFailedPermanently) {
        db.prepare(`
          UPDATE data_sync_jobs
          SET status = 'FAILED', completed_at = ?, error_message = ?, updated_at = ?
          WHERE id = ?
        `).run(new Date().toISOString(), err.message, new Date().toISOString(), job.id);
      } else {
        // Exponential backoff: backoff_seconds * 2^(retry_count)
        const delaySeconds = (job.backoff_seconds || 60) * Math.pow(2, job.retry_count);
        const nextScheduled = new Date(Date.now() + delaySeconds * 1000).toISOString();

        db.prepare(`
          UPDATE data_sync_jobs
          SET status = 'QUEUED', retry_count = ?, scheduled_at = ?, error_message = ?, updated_at = ?
          WHERE id = ?
        `).run(nextRetry, nextScheduled, err.message, new Date().toISOString(), job.id);
      }

      return { jobId: job.id, status: isFailedPermanently ? 'FAILED' : 'RETRY_QUEUED', error: err.message };
    }
  }

  /**
   * Job queries
   */
  getJobById(jobId) {
    const row = db.prepare(`
      SELECT j.*, s.display_name as source_display_name, s.name as source_name
      FROM data_sync_jobs j
      JOIN property_sources s ON j.source_id = s.id
      WHERE j.id = ?
    `).get(jobId);

    if (!row) return null;

    return {
      id: row.id,
      sourceId: row.source_id,
      sourceName: row.source_name,
      sourceDisplayName: row.source_display_name,
      jobType: row.job_type,
      status: row.status,
      scheduledAt: row.scheduled_at,
      startedAt: row.started_at,
      completedAt: row.completed_at,
      retryCount: row.retry_count,
      maxRetries: row.max_retries,
      errorMessage: row.error_message,
      metrics: JSON.parse(row.metrics || '{}'),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  getAllJobs(limit = 20) {
    const rows = db.prepare(`
      SELECT j.*, s.display_name as source_display_name, s.name as source_name
      FROM data_sync_jobs j
      JOIN property_sources s ON j.source_id = s.id
      ORDER BY j.created_at DESC
      LIMIT ?
    `).all(limit);

    return rows.map(row => ({
      id: row.id,
      sourceId: row.source_id,
      sourceName: row.source_name,
      sourceDisplayName: row.source_display_name,
      jobType: row.job_type,
      status: row.status,
      scheduledAt: row.scheduled_at,
      startedAt: row.started_at,
      completedAt: row.completed_at,
      retryCount: row.retry_count,
      maxRetries: row.max_retries,
      errorMessage: row.error_message,
      metrics: JSON.parse(row.metrics || '{}'),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }
}

export const syncEngine = new SyncEngine();
export default syncEngine;

