import { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { Logger } from '../utils/logger.js';
import { AppError, ErrorCode } from '../utils/errors.js';

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new AppError('NOT_FOUND', 'Route not found.', 404));
};

export function errorHandler(logger: Logger, isProd: boolean): ErrorRequestHandler {
  return (err, req, res, _next) => {
    let status = 500;
    let code: ErrorCode = 'INTERNAL_ERROR';
    let message = 'Something went wrong on our side.';
    let details: unknown;

    if (err instanceof AppError) {
      status = err.status;
      code = err.code;
      message = err.message;
    } else if (err instanceof ZodError) {
      status = 400;
      code = 'VALIDATION_ERROR';
      message = 'The request is invalid.';
      details = err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
    } else if (err?.type === 'entity.too.large') {
      status = 413;
      code = 'PAYLOAD_TOO_LARGE';
      message = 'The request is too large.';
    } else if (err?.type === 'entity.parse.failed') {
      status = 400;
      code = 'INVALID_JSON';
      message = 'The request body is not valid JSON.';
    }

    if (status >= 500) {
      logger.error({ requestId: req.id, code, errName: err?.name, errMessage: err?.message, stack: isProd ? undefined : err?.stack }, 'request failed');
    }
    if (res.headersSent) {
      res.end();
      return;
    }
    res.status(status).json({ error: { code, message, requestId: req.id, ...(details ? { details } : {}) } });
  };
}
