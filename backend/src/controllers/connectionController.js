import ConnectionService from '../services/connectionService.js';
import { successResponse } from '../utils/apiResponse.js';

export class ConnectionController {
  static sendRequest(req, res, next) {
    try {
      const { propertyId } = req.body;
      const result = ConnectionService.sendRequest(req.user.id, propertyId);
      return successResponse(res, result, 201);
    } catch (err) {
      next(err);
    }
  }

  static getUserConnections(req, res, next) {
    try {
      const role = req.query.role || req.user.activeRole;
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

