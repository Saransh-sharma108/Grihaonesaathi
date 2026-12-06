import AssistantService, { AssistantError } from '../services/assistantService.js';
import AssistantKnowledgeService from '../services/assistantKnowledgeService.js';
import { recordAuditLog } from '../middleware/auditLogger.js';
import { errorResponse, successResponse } from '../utils/apiResponse.js';

export class AssistantController {
  static async chat(req, res, next) {
    try {
      const result = await AssistantService.respond(req.validatedBody, req.user || null);
      return successResponse(res, result);
    } catch (err) {
      if (err instanceof AssistantError) {
        return errorResponse(res, err.message, err.code, err.statusCode, err.details);
      }
      return next(err);
    }
  }

  static listSources(_req, res, next) {
    try {
      return successResponse(res, AssistantKnowledgeService.listActiveSources());
    } catch (err) {
      return next(err);
    }
  }

  static getSource(req, res, next) {
    try {
      const source = AssistantKnowledgeService.getPublicSource(req.params.id);
      if (!source) return errorResponse(res, 'Knowledge source not found.', 'SOURCE_NOT_FOUND', 404);
      return successResponse(res, source);
    } catch (err) {
      return next(err);
    }
  }

  static listAdminSources(_req, res, next) {
    try {
      return successResponse(res, AssistantKnowledgeService.listAllSources());
    } catch (err) {
      return next(err);
    }
  }

  static listSyncRuns(req, res, next) {
    try {
      return successResponse(res, AssistantKnowledgeService.getSyncRuns(req.params.id, req.validatedQuery.limit));
    } catch (err) {
      return next(err);
    }
  }

  static addLegalSource(req, res, next) {
    try {
      const source = AssistantKnowledgeService.addLegalSource(req.validatedBody);
      recordAuditLog(req.user, 'ASSISTANT_SOURCE_INGESTED', 'ASSISTANT_SOURCE', source.id, {
        sourceType: 'OFFICIAL_LEGAL',
        status: source.status,
        jurisdiction: source.jurisdiction,
      }, req);
      return successResponse(res, source, 201);
    } catch (err) {
      if (err.statusCode) return errorResponse(res, err.message, err.code || 'SOURCE_INGEST_FAILED', err.statusCode);
      if (err.code === 'SQLITE_CONSTRAINT_PRIMARYKEY' || err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return errorResponse(res, 'A knowledge source with this ID already exists.', 'SOURCE_ID_EXISTS', 409);
      }
      return next(err);
    }
  }

  static setSourceStatus(req, res, next) {
    try {
      const source = AssistantKnowledgeService.setSourceStatus(
        req.validatedParams.id,
        req.validatedBody.status,
        req.user
      );
      if (!source) return errorResponse(res, 'Knowledge source not found.', 'SOURCE_NOT_FOUND', 404);
      recordAuditLog(req.user, 'ASSISTANT_SOURCE_STATUS_UPDATED', 'ASSISTANT_SOURCE', source.id, {
        status: source.status,
      }, req);
      return successResponse(res, source);
    } catch (err) {
      if (err.statusCode) return errorResponse(res, err.message, err.code || 'SOURCE_STATUS_UPDATE_FAILED', err.statusCode);
      return next(err);
    }
  }

  static async refreshSource(req, res, next) {
    try {
      const result = await AssistantKnowledgeService.refreshSource(req.validatedParams.id);
      recordAuditLog(req.user, 'ASSISTANT_SOURCE_REFRESHED', 'ASSISTANT_SOURCE', req.validatedParams.id, {
        status: result.status,
        updatedSourceId: result.sourceId || null,
      }, req);
      return successResponse(res, result);
    } catch (err) {
      if (err.statusCode) return errorResponse(res, err.message, err.code || 'SOURCE_REFRESH_FAILED', err.statusCode);
      return next(err);
    }
  }
}

export default AssistantController;
