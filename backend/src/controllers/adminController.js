import AdminService from '../services/adminService.js';
import { successResponse } from '../utils/apiResponse.js';
import { recordAuditLog } from '../middleware/auditLogger.js';

export class AdminController {
  static getStats(req, res, next) {
    try {
      const stats = AdminService.getPlatformStats();
      return successResponse(res, stats);
    } catch (err) {
      next(err);
    }
  }

  static getListings(req, res, next) {
    try {
      const listings = AdminService.getListingsForModeration();
      return successResponse(res, listings);
    } catch (err) {
      next(err);
    }
  }

  static updateListingStatus(req, res, next) {
    try {
      const { status, rejectionReason } = req.body;
      const result = AdminService.updateListingStatus(req.params.id, status, rejectionReason);
      recordAuditLog(req.user, 'ADMIN_MODERATE_LISTING', 'PROPERTY', req.params.id, { status, rejectionReason }, req);
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static updateListing(req, res, next) {
    try {
      const result = AdminService.updateListing(req.params.id, req.body);
      recordAuditLog(req.user, 'ADMIN_UPDATE_LISTING', 'PROPERTY', req.params.id, req.body, req);
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static getAuditLogs(req, res, next) {
    try {
      const limit = parseInt(req.query.limit || '50', 10);
      const logs = AdminService.getAuditLogs(limit);
      return successResponse(res, logs);
    } catch (err) {
      next(err);
    }
  }

  static getReports(req, res, next) {
    try {
      const reports = AdminService.getReports();
      return successResponse(res, reports);
    } catch (err) {
      next(err);
    }
  }
}

export default AdminController;

