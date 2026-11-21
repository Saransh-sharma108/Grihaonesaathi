import { errorResponse } from '../utils/apiResponse.js';

export function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      const dataToValidate = source === 'query' ? req.query : source === 'params' ? req.params : req.body;
      const parsed = schema.safeParse(dataToValidate);

      if (!parsed.success) {
        const issues = parsed.error.issues.map(i => ({
          field: i.path.join('.'),
          message: i.message,
        }));
        return errorResponse(res, 'Validation error in request parameters.', 'VALIDATION_ERROR', 400, issues);
      }

      if (source === 'query') {
        req.validatedQuery = parsed.data;
      } else if (source === 'params') {
        req.validatedParams = parsed.data;
      } else {
        req.validatedBody = parsed.data;
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}

