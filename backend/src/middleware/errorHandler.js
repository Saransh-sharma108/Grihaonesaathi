import { errorResponse } from '../utils/apiResponse.js';
import logger from '../utils/logger.js';

export function errorHandler(err, req, res, next) {
  logger.error(`Unhandled error at ${req.method} ${req.originalUrl}:`, err);

  if (err.name === 'SyntaxError' && err.status === 400 && 'body' in err) {
    return errorResponse(res, 'Malformed JSON payload.', 'INVALID_JSON', 400);
  }

  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'An internal server error occurred. Please try again.';
  const code = err.code || 'INTERNAL_SERVER_ERROR';

  return errorResponse(res, message, code, statusCode, process.env.NODE_ENV === 'development' ? err.stack : undefined);
}

