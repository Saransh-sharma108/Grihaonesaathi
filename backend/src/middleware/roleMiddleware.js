import { errorResponse } from '../utils/apiResponse.js';

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required.', 'UNAUTHORIZED', 401);
    }

    const hasRole = req.user.roles && req.user.roles.some(role => allowedRoles.includes(role));

    if (!hasRole && !req.user.roles.includes('ADMIN')) {
      return errorResponse(
        res,
        `Access restricted. Required role: ${allowedRoles.join(' or ')}.`,
        'FORBIDDEN',
        403
      );
    }

    next();
  };
}

