/**
 * Consistent Standard Response Envelope for Griha Saathi API
 * { success: boolean, data?: any, error?: { code: string, message: string, details?: any }, pagination?: any }
 */

export function successResponse(res, data, statusCode = 200, pagination = null) {
  const payload = {
    success: true,
    data,
  };
  if (pagination) {
    payload.pagination = pagination;
  }
  return res.status(statusCode).json(payload);
}

export function errorResponse(res, message, code = 'INTERNAL_ERROR', statusCode = 500, details = null) {
  const payload = {
    success: false,
    error: {
      code,
      message,
    },
  };
  if (details) {
    payload.error.details = details;
  }
  return res.status(statusCode).json(payload);
}

