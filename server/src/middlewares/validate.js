import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';

/** Build Express middleware from a Zod schema. */
export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      req[source] = parsed;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        return next(new ApiError(400, 'Invalid input', details));
      }
      return next(error);
    }
  };
}

export function validateParams(schema) {
  return validate(schema, 'params');
}
