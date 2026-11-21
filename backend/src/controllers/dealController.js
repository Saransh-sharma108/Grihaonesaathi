import DealService from '../services/dealService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export class DealController {
  static getUserDeals(req, res, next) {
    try {
      const role = req.query.role || req.user.activeRole;
      const deals = DealService.getUserDeals(req.user.id, role);
      return successResponse(res, deals);
    } catch (err) {
      next(err);
    }
  }

  static getById(req, res, next) {
    try {
      const deal = DealService.getById(req.params.id, req.user.id);
      if (!deal) {
        return errorResponse(res, 'Deal not found.', 'NOT_FOUND', 404);
      }
      return successResponse(res, deal);
    } catch (err) {
      next(err);
    }
  }

  static generateAgreementDraft(req, res, next) {
    try {
      const draft = DealService.generateAgreementDraft(req.params.id, req.user.id);
      return successResponse(res, draft);
    } catch (err) {
      next(err);
    }
  }
}

export default DealController;

