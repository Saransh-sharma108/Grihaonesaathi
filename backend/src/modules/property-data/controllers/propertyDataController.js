// Griha Saathi — Property Data Engine Controller
// Secure REST endpoints for source registry, sync operations, data quality and deduplication

import SourceRegistryService from '../services/source-registry.service.js';
import FreshnessService from '../services/freshness.service.js';
import DeduplicationService from '../services/deduplication.service.js';
import AvailabilityService from '../services/availability.service.js';
import syncEngine from '../jobs/sync-engine.js';
import { successResponse, errorResponse } from '../../../utils/apiResponse.js';
import { execFile } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import db from '../../../db/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../../../../');
const CLI_PATH = path.resolve(PROJECT_ROOT, 'backend/data_acquisition/cli.py');

function resolvePythonBinary() {
  const candidates = [
    process.env.PYTHON_PATH,
    'C:\\Users\\veilo\\AppData\\Local\\Programs\\Python\\Python312\\python.exe',
    'python',
    'python3'
  ].filter(Boolean);

  for (const bin of candidates) {
    if (path.isAbsolute(bin) && fs.existsSync(bin)) {
      return bin;
    }
  }
  return candidates[0] || 'python';
}

export class PropertyDataController {
  /**
   * GET /api/v1/property-data/sources
   */
  static async getSources(req, res) {
    try {
      const sources = SourceRegistryService.getAllSources();
      return successResponse(res, sources);
    } catch (err) {
      return errorResponse(res, err.message, 'SOURCES_FETCH_FAILED', 500);
    }
  }

  /**
   * GET /api/v1/property-data/sources/:id/status
   */
  static async getSourceStatus(req, res) {
    try {
      const { id } = req.params;
      const source = SourceRegistryService.getSourceById(id);
      if (!source) {
        return errorResponse(res, `Source '${id}' not found`, 'SOURCE_NOT_FOUND', 404);
      }
      return successResponse(res, source);
    } catch (err) {
      return errorResponse(res, err.message, 'SOURCE_STATUS_FAILED', 500);
    }
  }

  /**
   * PATCH /api/v1/property-data/sources/:id/permission (Admin only)
   */
  static async updateSourcePermission(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;
      const updated = SourceRegistryService.updatePermission(id, updates, req.user);
      return successResponse(res, updated);
    } catch (err) {
      return errorResponse(res, err.message, 'PERMISSION_UPDATE_FAILED', 400);
    }
  }

  /**
   * POST /api/v1/property-data/sources/:id/sync (Admin only)
   */
  static async syncSource(req, res) {
    try {
      const { id } = req.params;
      const options = req.body || {};
      const result = await syncEngine.runSyncJobNow(id, options, req.user);
      return successResponse(res, result);
    } catch (err) {
      return errorResponse(res, err.message, 'SYNC_FAILED', 400);
    }
  }

  /**
   * GET /api/v1/property-data/jobs
   */
  static async getJobs(req, res) {
    try {
      const limit = parseInt(req.query.limit || '20', 10);
      const jobs = syncEngine.getAllJobs(limit);
      return successResponse(res, jobs);
    } catch (err) {
      return errorResponse(res, err.message, 'JOBS_FETCH_FAILED', 500);
    }
  }

  /**
   * GET /api/v1/property-data/jobs/:id
   */
  static async getJobById(req, res) {
    try {
      const { id } = req.params;
      const job = syncEngine.getJobById(id);
      if (!job) {
        return errorResponse(res, `Job '${id}' not found`, 'JOB_NOT_FOUND', 404);
      }
      return successResponse(res, job);
    } catch (err) {
      return errorResponse(res, err.message, 'JOB_FETCH_FAILED', 500);
    }
  }

  /**
   * GET /api/v1/property-data/quality
   */
  static async getQuality(req, res) {
    try {
      const metrics = FreshnessService.getQualityMetrics();
      return successResponse(res, metrics);
    } catch (err) {
      return errorResponse(res, err.message, 'QUALITY_METRICS_FAILED', 500);
    }
  }

  /**
   * GET /api/v1/property-data/duplicates
   */
  static async getDuplicates(req, res) {
    try {
      const duplicates = DeduplicationService.getPendingDuplicates();
      return successResponse(res, duplicates);
    } catch (err) {
      return errorResponse(res, err.message, 'DUPLICATES_FETCH_FAILED', 500);
    }
  }

  /**
   * POST /api/v1/property-data/duplicates/:id/resolve (Admin only)
   */
  static async resolveDuplicate(req, res) {
    try {
      const { id } = req.params;
      const { action, notes } = req.body;
      if (!action || !['MERGE', 'DISMISS'].includes(action)) {
        return errorResponse(res, "Action must be 'MERGE' or 'DISMISS'", 'INVALID_ACTION', 400);
      }
      const result = DeduplicationService.resolveDuplicate(id, action, notes, req.user);
      return successResponse(res, result);
    } catch (err) {
      return errorResponse(res, err.message, 'DUPLICATE_RESOLVE_FAILED', 400);
    }
  }

  /**
   * GET /api/v1/property-data/freshness
   */
  static async getFreshness(req, res) {
    try {
      const metrics = FreshnessService.getQualityMetrics();
      return successResponse(res, {
        freshnessMetrics: metrics.sourceBreakdown,
        evaluatedAt: metrics.evaluatedAt,
      });
    } catch (err) {
      return errorResponse(res, err.message, 'FRESHNESS_FETCH_FAILED', 500);
    }
  }

  /**
   * GET /api/v1/property-data/availability
   */
  static async getAvailability(req, res) {
    try {
      const metrics = FreshnessService.getQualityMetrics();
      return successResponse(res, {
        availabilityDistribution: metrics.availabilityDistribution,
        evaluatedAt: metrics.evaluatedAt,
      });
    } catch (err) {
      return errorResponse(res, err.message, 'AVAILABILITY_FETCH_FAILED', 500);
    }
  }

  /**
   * POST /api/v1/property-data/python-sync (Admin only)
   * Executes the Python Automated Real Estate Data Acquisition Engine
   */
  static async runPythonSync(req, res) {
    try {
      const source = req.body?.source || 'all';
      const region = req.body?.region || null;
      const pythonBin = resolvePythonBinary();

      const args = [CLI_PATH, 'sync', '--source', source];
      if (region) {
        args.push('--region', region);
      }

      const runSyncPromise = new Promise((resolve, reject) => {
        execFile(
          pythonBin,
          args,
          { cwd: PROJECT_ROOT, timeout: 60000 },
          (error, stdout, stderr) => {
            if (error) {
              return reject({ error, stdout, stderr });
            }
            resolve({ stdout, stderr });
          }
        );
      });

      const { stdout } = await runSyncPromise;
      return successResponse(res, {
        output: stdout,
        source,
        region,
        executedAt: new Date().toISOString()
      }, 'Python acquisition synchronizer executed successfully');
    } catch (err) {
      return errorResponse(res, err.stderr || err.error?.message || err.message, 'PYTHON_SYNC_FAILED', 500);
    }
  }

  /**
   * GET /api/v1/property-data/stats
   * Aggregated acquisition engine & regional coverage statistics
   */
  static async getAcquisitionStats(req, res) {
    try {
      const totalProperties = db.prepare("SELECT COUNT(*) as count FROM properties WHERE deleted_at IS NULL").get().count;

      const byRegionRows = db.prepare(`
        SELECT pl.state, COUNT(p.id) as count
        FROM properties p
        JOIN property_locations pl ON p.id = pl.property_id
        WHERE p.deleted_at IS NULL
          AND LOWER(TRIM(pl.state)) IN ('delhi (nct)', 'delhi', 'haryana', 'punjab', 'himachal pradesh', 'jammu & kashmir', 'jammu and kashmir')
        GROUP BY pl.state
        ORDER BY count DESC
      `).all();

      const byCityRows = db.prepare(`
        SELECT pl.state, pl.city, COUNT(p.id) as count
        FROM properties p
        JOIN property_locations pl ON p.id = pl.property_id
        WHERE p.deleted_at IS NULL
          AND LOWER(TRIM(pl.state)) IN ('delhi (nct)', 'delhi', 'haryana', 'punjab', 'himachal pradesh', 'jammu & kashmir', 'jammu and kashmir')
        GROUP BY pl.state, pl.city
        ORDER BY pl.state ASC, count DESC
      `).all();

      const flaggedMissingStateCount = db.prepare(`
        SELECT COUNT(p.id) as count
        FROM properties p
        LEFT JOIN property_locations pl ON p.id = pl.property_id
        WHERE p.deleted_at IS NULL AND (pl.state IS NULL OR TRIM(pl.state) = '')
      `).get().count;

      const bySourceRows = db.prepare(`
        SELECT s.id, s.name, s.display_name, s.source_type, s.sync_frequency_minutes,
               COUNT(p.id) as count
        FROM property_sources s
        LEFT JOIN properties p ON s.id = p.source_id AND p.deleted_at IS NULL
        GROUP BY s.id
        ORDER BY count DESC
      `).all();

      const byVerificationRows = db.prepare(`
        SELECT COALESCE(verification_status, 'UNVERIFIED') as verification_status, COUNT(id) as count
        FROM properties
        WHERE deleted_at IS NULL
        GROUP BY verification_status
      `).all();

      const byAvailabilityRows = db.prepare(`
        SELECT COALESCE(p.availability_status, pa.status, 'RECENTLY_SYNCHRONIZED') as status, COUNT(p.id) as count
        FROM properties p
        LEFT JOIN property_availability pa ON p.id = pa.property_id
        WHERE p.deleted_at IS NULL
        GROUP BY COALESCE(p.availability_status, pa.status, 'RECENTLY_SYNCHRONIZED')
        ORDER BY count DESC
      `).all();

      const blockedSources = db.prepare(`
        SELECT s.name, s.display_name, p.permission_status, p.block_reason
        FROM property_sources s
        JOIN data_source_permissions p ON s.id = p.source_id
        WHERE p.permission_status = 'BLOCKED' OR p.permission_status = 'DISABLED'
      `).all();

      const pendingDuplicates = db.prepare(`
        SELECT COUNT(*) as count FROM duplicate_review_queue WHERE status = 'PENDING_REVIEW'
      `).get().count;

      const expiredCount = db.prepare(`
        SELECT COUNT(*) as count FROM properties
        WHERE deleted_at IS NULL AND (availability_status = 'EXPIRED' OR status = 'EXPIRED')
      `).get().count;

      const staleFlaggedCount = db.prepare(`
        SELECT COUNT(*) as count FROM properties
        WHERE deleted_at IS NULL AND is_stale_flagged = 1
      `).get().count;

      const failedImportsCount = db.prepare(`
        SELECT COUNT(*) as count FROM ingestion_logs
        WHERE status IN ('FAILED', 'PARTIALLY_FAILED', 'BLOCKED_BY_POLICY')
      `).get().count;

      const pendingOwnerVerificationCount = db.prepare(`
        SELECT COUNT(*) as count FROM properties
        WHERE deleted_at IS NULL AND COALESCE(verification_status, 'UNVERIFIED') IN ('UNVERIFIED', 'SOURCE_CONFIRMED')
      `).get().count;

      const suspiciousFlaggedCount = db.prepare(`
        SELECT COUNT(*) as count FROM properties WHERE deleted_at IS NULL AND is_suspicious_flagged = 1
      `).get().count;

      const recentPriceChanges = db.prepare(`
        SELECT h.*, p.title as property_title
        FROM property_price_history h
        JOIN properties p ON h.property_id = p.id
        ORDER BY h.detected_at DESC
        LIMIT 10
      `).all();

      return successResponse(res, {
        totalProperties,
        byRegion: byRegionRows,
        byCity: byCityRows,
        bySource: bySourceRows,
        byVerificationStatus: byVerificationRows,
        byAvailability: byAvailabilityRows,
        blockedSources,
        pendingDuplicates,
        expiredCount,
        staleFlaggedCount,
        suspiciousFlaggedCount,
        failedImportsCount,
        pendingOwnerVerificationCount,
        flaggedMissingStateCount,
        recentPriceChanges,
        sourcesWithCredentials: SourceRegistryService.getAllSources(),
        generatedAt: new Date().toISOString()
      });
    } catch (err) {
      return errorResponse(res, err.message, 'ACQUISITION_STATS_FAILED', 500);
    }
  }

  /**
   * GET /api/v1/property-data/sources/health
   */
  static async getSourcesHealth(req, res) {
    try {
      const sources = SourceRegistryService.getAllSources();
      const healthRows = sources.map((src) => {
        const latestLog = db.prepare(`
          SELECT status, records_fetched, records_ingested, records_rejected, errors, executed_at, duration_ms
          FROM ingestion_logs
          WHERE source_id = ?
          ORDER BY executed_at DESC
          LIMIT 1
        `).get(src.id);

        const healthState =
          src.permissionStatus !== 'APPROVED' || !src.isActive
            ? 'BLOCKED_OR_DISABLED'
            : src.missingCredentials?.some((m) => !m.includes('optional'))
            ? 'MISSING_CREDENTIALS'
            : latestLog?.status === 'FAILED'
            ? 'DEGRADED'
            : 'HEALTHY';

        return {
          id: src.id,
          name: src.name,
          displayName: src.displayName,
          sourceType: src.sourceType,
          healthState,
          permissionStatus: src.permissionStatus,
          syncMode: src.syncFrequencyMinutes > 0 ? 'SCHEDULED_SYNC' : 'REAL_TIME_OR_ON_DEMAND',
          syncFrequencyMinutes: src.syncFrequencyMinutes,
          totalListings: src.totalListings,
          lastSyncAt: src.lastSyncAt,
          missingCredentials: src.missingCredentials,
          lastRunStatus: latestLog?.status || 'NEVER_RUN',
          lastRunErrors: latestLog ? JSON.parse(latestLog.errors || '[]') : [],
        };
      });

      return successResponse(res, {
        sources: healthRows,
        checkedAt: new Date().toISOString(),
      });
    } catch (err) {
      return errorResponse(res, err.message, 'SOURCES_HEALTH_FAILED', 500);
    }
  }

  /**
   * GET /api/v1/property-data/logs
   */
  static async getIngestionLogs(req, res) {
    try {
      const limit = Math.min(100, parseInt(req.query.limit || '30', 10));
      const rows = db.prepare(`
        SELECT l.*, s.name as source_name, s.display_name as source_display_name
        FROM ingestion_logs l
        JOIN property_sources s ON l.source_id = s.id
        ORDER BY l.executed_at DESC
        LIMIT ?
      `).all(limit);

      return successResponse(
        res,
        rows.map((r) => ({
          ...r,
          rejectionReasons: JSON.parse(r.rejection_reasons || '{}'),
          errors: JSON.parse(r.errors || '[]'),
        }))
      );
    } catch (err) {
      return errorResponse(res, err.message, 'INGESTION_LOGS_FAILED', 500);
    }
  }

  /**
   * POST /api/v1/property-data/ingest/authorized (Admin only)
   * Ingests authorized landlord, broker, or partner feed records through the full validation pipeline
   */
  static async ingestAuthorized(req, res) {
    try {
      const { source = 'partner_feed', listings = [] } = req.body || {};
      if (!Array.isArray(listings) || listings.length === 0) {
        return errorResponse(res, 'Provide a non-empty listings array for authorized ingestion.', 'INVALID_PAYLOAD', 400);
      }

      const result = await syncEngine.runSyncJobNow(source, { listings, feedData: listings }, req.user);
      return successResponse(res, result, 201);
    } catch (err) {
      return errorResponse(res, err.message, 'AUTHORIZED_INGEST_FAILED', 400);
    }
  }
}

export default PropertyDataController;
