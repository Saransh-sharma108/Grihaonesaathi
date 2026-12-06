import { Router } from 'express';
import { z } from 'zod';
import AssistantController from '../controllers/assistantController.js';
import { ALL_INDIA_REGIONS } from '../constants/regions.js';
import { authenticate, optionalAuthenticate } from '../middleware/authMiddleware.js';
import { assistantLimiter } from '../middleware/rateLimiter.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';

const historyItemSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(2000),
});

const legalJurisdictions = ['IN', ...new Set(ALL_INDIA_REGIONS.map((region) => region.code))];
const chatSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  history: z.array(historyItemSchema.extend({
    propertyIds: z.array(z.string().trim().min(1).max(100)).max(8).default([]),
  })).max(12).default([]),
});

const legalSourceSchema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{2,99}$/),
  title: z.string().trim().min(3).max(200),
  issuer: z.string().trim().min(2).max(160),
  jurisdiction: z.string().refine((value) => legalJurisdictions.includes(value), 'Unsupported legal-source jurisdiction.'),
  reference: z.string().trim().max(300).optional(),
  topicKey: z.string().regex(/^[a-z0-9][a-z0-9-]{1,79}$/),
  url: z.string().url().max(2048),
  publishedAt: z.string().datetime({ offset: true }).optional(),
  expiresAt: z.string().datetime({ offset: true }).optional(),
  content: z.string().trim().min(100).max(100000),
  autoRefresh: z.boolean().default(false),
  refreshIntervalDays: z.number().int().min(1).max(365).default(90),
  supersedesSourceId: z.string().trim().min(3).max(100).optional(),
});

const sourceIdSchema = z.object({
  id: z.string().min(3).max(100),
});

const sourceStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'PENDING_REVIEW', 'DISABLED']),
});

const syncRunsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

const router = Router();

router.post('/chat', assistantLimiter, optionalAuthenticate, validate(chatSchema), AssistantController.chat);
router.get('/sources', AssistantController.listSources);
router.get('/sources/:id', validate(sourceIdSchema, 'params'), AssistantController.getSource);

router.get('/admin/sources', authenticate, requireRole('ADMIN'), AssistantController.listAdminSources);
router.get(
  '/admin/sources/:id/sync-runs',
  authenticate,
  requireRole('ADMIN'),
  validate(sourceIdSchema, 'params'),
  validate(syncRunsQuerySchema, 'query'),
  AssistantController.listSyncRuns
);
router.post(
  '/admin/sources',
  authenticate,
  requireRole('ADMIN'),
  validate(legalSourceSchema),
  AssistantController.addLegalSource
);
router.patch(
  '/admin/sources/:id/status',
  authenticate,
  requireRole('ADMIN'),
  validate(sourceIdSchema, 'params'),
  validate(sourceStatusSchema),
  AssistantController.setSourceStatus
);
router.post(
  '/admin/sources/:id/refresh',
  authenticate,
  requireRole('ADMIN'),
  validate(sourceIdSchema, 'params'),
  AssistantController.refreshSource
);

export default router;
