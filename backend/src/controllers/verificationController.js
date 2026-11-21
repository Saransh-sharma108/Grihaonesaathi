import VerificationService from '../services/verificationService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { recordAuditLog } from '../middleware/auditLogger.js';

export class VerificationController {
  static initiate(req, res, next) {
    try {
      const result = VerificationService.initiateRequest(req.user.id, req.validatedBody);
      recordAuditLog(req.user, 'VERIFICATION_INITIATE', 'VERIFICATION', result.id, req.validatedBody, req);
      return successResponse(res, result, 201);
    } catch (err) {
      next(err);
    }
  }

  static grantConsent(req, res, next) {
    try {
      const result = VerificationService.grantTenantConsent(req.params.id, req.user.id, req.validatedBody.consentVersion);
      recordAuditLog(req.user, 'VERIFICATION_CONSENT_GRANTED', 'VERIFICATION', req.params.id, { version: req.validatedBody.consentVersion }, req);
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static uploadDocument(req, res, next) {
    try {
      const { documentType, identifier } = req.body;
      const fileBuffer = req.file ? req.file.buffer : null;
      const fileName = req.file ? req.file.originalname : 'document.pdf';

      const result = VerificationService.uploadDocument(req.params.id, req.user.id, {
        documentType: documentType || 'AADHAAR_MASKED',
        identifier: identifier || 'XXXX-XXXX-1234',
        fileBuffer,
        fileName,
      });

      recordAuditLog(req.user, 'VERIFICATION_DOC_UPLOADED', 'VERIFICATION', req.params.id, { type: documentType }, req);
      return successResponse(res, result, 201);
    } catch (err) {
      next(err);
    }
  }

  static submitReference(req, res, next) {
    try {
      const result = VerificationService.submitOfficialReference(req.params.id, req.user.id, req.validatedBody);
      recordAuditLog(req.user, 'VERIFICATION_OFFICIAL_SUBMIT', 'VERIFICATION', req.params.id, req.validatedBody, req);
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static getUserRequests(req, res, next) {
    try {
      const role = req.query.role || req.user.activeRole;
      const requests = VerificationService.getUserRequests(req.user.id, role);
      return successResponse(res, requests);
    } catch (err) {
      next(err);
    }
  }

  static getById(req, res, next) {
    try {
      const request = VerificationService.getById(req.params.id, req.user.id);
      if (!request) {
        return errorResponse(res, 'Verification request not found.', 'NOT_FOUND', 404);
      }
      return successResponse(res, request);
    } catch (err) {
      next(err);
    }
  }
}

export default VerificationController;

