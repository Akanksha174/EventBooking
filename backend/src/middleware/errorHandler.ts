import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors.js';

/** Turns every thrown error into a consistent { error } JSON response. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message });
  } else if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Request body is not valid JSON' });
  } else {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
};
