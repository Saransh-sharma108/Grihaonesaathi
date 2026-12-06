// Griha Saathi — Property Data Engine Routes
// All routes protected by authentication and role-based access controls

import { Router } from 'express';
import PropertyDataController from '../controllers/propertyDataController.js';
import { authenticate } from '../../../middleware/authMiddleware.js';
import { requireRole } from '../../../middleware/roleMiddleware.js';

const router = Router();

// Standard authenticated routes
router.use(authenticate);

// 1. Data Sources & Status
router.get('/sources', PropertyDataController.getSources);
router.get('/sources/health', PropertyDataController.getSourcesHealth);
router.get('/sources/:id/status', PropertyDataController.getSourceStatus);

// 2. Metrics & Observability
router.get('/quality', PropertyDataController.getQuality);
router.get('/freshness', PropertyDataController.getFreshness);
router.get('/availability', PropertyDataController.getAvailability);
router.get('/stats', PropertyDataController.getAcquisitionStats);

// 3. Jobs Inspection & Ingestion Logs
router.get('/jobs', PropertyDataController.getJobs);
router.get('/jobs/:id', PropertyDataController.getJobById);
router.get('/logs', PropertyDataController.getIngestionLogs);

// 4. Duplicate Review Queue
router.get('/duplicates', PropertyDataController.getDuplicates);

// Admin-Restricted Management Routes
router.patch('/sources/:id/permission', requireRole('ADMIN'), PropertyDataController.updateSourcePermission);
router.post('/sources/:id/sync', requireRole('ADMIN'), PropertyDataController.syncSource);
router.post('/ingest/authorized', requireRole('ADMIN'), PropertyDataController.ingestAuthorized);
router.post('/python-sync', requireRole('ADMIN'), PropertyDataController.runPythonSync);
router.post('/duplicates/:id/resolve', requireRole('ADMIN'), PropertyDataController.resolveDuplicate);

export default router;

