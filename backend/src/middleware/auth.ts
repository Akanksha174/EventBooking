import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors.js';

/** Authentication: who are you? Reads "Authorization: Bearer <token>". */
export function requireAuth(jwtSecret: string): RequestHandler {
  return (req, res, next) => {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (!token) throw new AppError(401, 'Please log in');
    try {
      const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] }) as jwt.JwtPayload;
      res.locals.user = { id: Number(payload.sub), role: payload.role };
    } catch {
      throw new AppError(401, 'Your session has expired, please log in again');
    }
    next();
  };
}

/** Authorisation: are you allowed? Must run after requireAuth. */
export const requireAdmin: RequestHandler = (_req, res, next) => {
  if (res.locals.user.role !== 'admin') throw new AppError(403, 'Admins only');
  next();
};
