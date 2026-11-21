import NegotiationService from '../services/negotiationService.js';
import { successResponse } from '../utils/apiResponse.js';
import { recordAuditLog } from '../middleware/auditLogger.js';

export class NegotiationController {
  static createOffer(req, res, next) {
    try {
      const negotiation = NegotiationService.createOffer(req.user.id, req.validatedBody);
      recordAuditLog(req.user, 'NEGOTIATION_CREATE', 'NEGOTIATION', negotiation.id, req.validatedBody, req);
      return successResponse(res, negotiation, 201);
    } catch (err) {
      next(err);
    }
  }

  static counterOffer(req, res, next) {
    try {
      const negotiation = NegotiationService.counterOffer(req.params.id, req.user.id, req.validatedBody);
      recordAuditLog(req.user, 'NEGOTIATION_COUNTER', 'NEGOTIATION', req.params.id, req.validatedBody, req);
      return successResponse(res, negotiation);
    } catch (err) {
      next(err);
    }
  }

  static acceptOffer(req, res, next) {
    try {
      const result = NegotiationService.acceptOffer(req.params.id, req.user.id);
      recordAuditLog(req.user, 'NEGOTIATION_ACCEPT', 'NEGOTIATION', req.params.id, { dealId: result.dealId }, req);
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static rejectOffer(req, res, next) {
    try {
      const negotiation = NegotiationService.rejectOffer(req.params.id, req.user.id);
      recordAuditLog(req.user, 'NEGOTIATION_REJECT', 'NEGOTIATION', req.params.id, {}, req);
      return successResponse(res, negotiation);
    } catch (err) {
      next(err);
    }
  }

  static getUserNegotiations(req, res, next) {
    try {
      const role = req.query.role || req.user.activeRole;
      const negotiations = NegotiationService.getUserNegotiations(req.user.id, role);
      return successResponse(res, negotiations);
    } catch (err) {
      next(err);
    }
  }

  static getById(req, res, next) {
    try {
      const negotiation = NegotiationService.getById(req.params.id, req.user.id);
      return successResponse(res, negotiation);
    } catch (err) {
      next(err);
    }
  }
}

export default NegotiationController;

