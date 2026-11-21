import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import db from '../db/database.js';
import { errorResponse } from '../utils/apiResponse.js';

export function authenticate(req, res, next) {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.access_token) {
      token = req.cookies.access_token;
    }

    if (!token) {
      return errorResponse(res, 'Authentication required. No token provided.', 'UNAUTHORIZED', 401);
    }

    const decoded = jwt.verify(token, config.jwt.secret);

    // Verify user exists and is active in database
    const user = db.prepare('SELECT id, email, full_name, active_role, is_active, is_suspended FROM users WHERE id = ?').get(decoded.id);

    if (!user) {
      return errorResponse(res, 'User session invalid or user deleted.', 'UNAUTHORIZED', 401);
    }

    if (user.is_suspended) {
      return errorResponse(res, 'Account suspended by moderation team.', 'ACCOUNT_SUSPENDED', 403);
    }

    // Load all roles assigned to user
    const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(user.id).map(r => r.role);

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      activeRole: user.active_role,
      roles,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return errorResponse(res, 'Session token expired. Please refresh token or log in again.', 'TOKEN_EXPIRED', 401);
    }
    return errorResponse(res, 'Invalid authentication token.', 'INVALID_TOKEN', 401);
  }
}

// Optional authentication for public listings where user may or may not be logged in
export function optionalAuthenticate(req, res, next) {
  try {
    let token = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.access_token) {
      token = req.cookies.access_token;
    }

    if (token) {
      const decoded = jwt.verify(token, config.jwt.secret);
      const user = db.prepare('SELECT id, email, full_name, active_role, is_active, is_suspended FROM users WHERE id = ?').get(decoded.id);
      if (user && !user.is_suspended) {
        const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(user.id).map(r => r.role);
        req.user = {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          activeRole: user.active_role,
          roles,
        };
      }
    }
  } catch {
    // Silently continue as guest
  }
  next();
}

