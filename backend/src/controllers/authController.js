import AuthService from '../services/authService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { recordAuditLog } from '../middleware/auditLogger.js';

export class AuthController {
  static async register(req, res, next) {
    try {
      const result = await AuthService.register(req.validatedBody);

      // Set HttpOnly refresh token cookie
      res.cookie('refresh_token', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 3600 * 1000,
      });

      res.cookie('access_token', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000,
      });

      recordAuditLog(result.user, 'USER_REGISTER', 'USER', result.user.id, { role: req.validatedBody.role }, req);

      return successResponse(res, result, 201);
    } catch (err) {
      next(err);
    }
  }

  static async login(req, res, next) {
    try {
      const result = await AuthService.login(req.validatedBody);

      res.cookie('refresh_token', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 3600 * 1000,
      });

      res.cookie('access_token', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000,
      });

      recordAuditLog(result.user, 'USER_LOGIN', 'USER', result.user.id, {}, req);

      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static switchRole(req, res, next) {
    try {
      const { targetRole } = req.validatedBody;
      const result = AuthService.switchRole(req.user.id, targetRole);

      res.cookie('access_token', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000,
      });

      recordAuditLog(req.user, 'ROLE_SWITCH', 'USER', req.user.id, { from: req.user.activeRole, to: targetRole }, req);

      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static getMe(req, res, next) {
    try {
      const user = AuthService.getMe(req.user.id);
      if (!user) {
        return errorResponse(res, 'User profile not found.', 'NOT_FOUND', 404);
      }
      return successResponse(res, user);
    } catch (err) {
      next(err);
    }
  }

  static logout(req, res) {
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return successResponse(res, { message: 'Logged out successfully.' });
  }
}

export default AuthController;

