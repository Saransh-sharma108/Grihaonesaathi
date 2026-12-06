import ConnectionService from '../services/connectionService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export class ConnectionController {
  static sendRequest(req, res, next) {
    try {
      const { propertyId } = req.body;
      if (typeof propertyId !== 'string' || !propertyId.trim()) {
        return errorResponse(res, 'A property listing is required.', 'PROPERTY_REQUIRED', 400);
      }
      const result = ConnectionService.sendRequest(req.user.id, propertyId);
      return successResponse(res, result, 201);
    } catch (err) {
      next(err);
    }
  }

  static getUserConnections(req, res, next) {
    try {
      const role = String(req.query.role || req.user.activeRole).toUpperCase();
      if (!['RENTER', 'LANDLORD'].includes(role) || !req.user.roles.includes(role)) {
        return errorResponse(res, 'You are not authorized to view connections for this role.', 'FORBIDDEN', 403);
      }
      const result = ConnectionService.getUserConnections(req.user.id, role);
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static scheduleVisit(req, res, next) {
    try {
      const result = ConnectionService.scheduleVisit(req.user.id, req.body);
      return successResponse(res, result, 201);
    } catch (err) {
      next(err);
    }
  }
}

export default ConnectionController;

