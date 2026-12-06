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
    if (!decoded.sid) {
      return errorResponse(res, 'Session is invalid. Please sign in again.', 'INVALID_SESSION', 401);
    }

    const session = db.prepare(`
      SELECT id FROM auth_sessions
      WHERE id = ? AND user_id = ? AND revoked_at IS NULL AND expires_at > ?
    `).get(decoded.sid, decoded.id, new Date().toISOString());
    if (!session) {
      return errorResponse(res, 'Session has expired or been revoked. Please sign in again.', 'SESSION_REVOKED', 401);
    }

    // Verify user exists and is active in database
    const user = db.prepare('SELECT id, email, full_name, active_role, is_active, is_suspended FROM users WHERE id = ?').get(decoded.id);

    if (!user) {
      return errorResponse(res, 'User session invalid or user deleted.', 'UNAUTHORIZED', 401);
    }

    if (user.is_suspended || !user.is_active) {
      return errorResponse(res, 'Account is currently unable to sign in.', 'ACCOUNT_UNAVAILABLE', 403);
    }

    db.prepare(`
      UPDATE auth_sessions SET last_used_at = ?
      WHERE id = ? AND last_used_at < ?
    `).run(
      new Date().toISOString(),
      decoded.sid,
      new Date(Date.now() - 5 * 60 * 1000).toISOString()
    );

    // Load all roles assigned to user
    const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(user.id).map(r => r.role);

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      activeRole: user.active_role,
      roles,
      sessionId: decoded.sid,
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
      if (!decoded.sid) return next();
      const session = db.prepare(`
        SELECT id FROM auth_sessions
        WHERE id = ? AND user_id = ? AND revoked_at IS NULL AND expires_at > ?
      `).get(decoded.sid, decoded.id, new Date().toISOString());
      if (!session) return next();
      const user = db.prepare('SELECT id, email, full_name, active_role, is_active, is_suspended FROM users WHERE id = ?').get(decoded.id);
      if (user && user.is_active && !user.is_suspended) {
        const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(user.id).map(r => r.role);
        req.user = {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          activeRole: user.active_role,
          roles,
          sessionId: decoded.sid,
        };
      }
    }
  } catch {
    // Silently continue as guest
  }
  next();
}

