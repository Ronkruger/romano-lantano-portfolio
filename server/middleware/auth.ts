import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env, requireServerSecret } from '../config/env.js';

export interface AdminTokenPayload {
  sub: string;
  username: string;
  jti?: string;
  exp?: number;
}

export const authCookieName = 'portfolio_admin_token';
export const jwtAlgorithm = 'HS256' as const;

/**
 * Tokens revoked by logout, kept until they would have expired anyway.
 * In-memory: fine for a single server instance; a restart clears the list
 * (tokens still expire after 8 hours regardless).
 */
const revokedTokens = new Map<string, number>();

const pruneRevokedTokens = () => {
  const now = Date.now();
  for (const [jti, expiresAt] of revokedTokens) {
    if (expiresAt <= now) revokedTokens.delete(jti);
  }
};

export const revokeToken = (payload: AdminTokenPayload) => {
  if (!payload.jti) return;
  pruneRevokedTokens();
  revokedTokens.set(payload.jti, (payload.exp ?? Math.floor(Date.now() / 1000) + 8 * 60 * 60) * 1000);
};

export const verifyAdminToken = (token: string) => {
  const payload = jwt.verify(token, requireServerSecret(env.jwtSecret, 'JWT_SECRET'), {
    algorithms: [jwtAlgorithm],
  }) as AdminTokenPayload;

  if (payload.jti && revokedTokens.has(payload.jti)) {
    throw new Error('Token revoked.');
  }

  return payload;
};

export const requireAdmin = (request: Request, response: Response, next: NextFunction) => {
  const token = request.cookies?.[authCookieName];

  if (!token) {
    response.status(401).json({ message: 'Authentication required.' });
    return;
  }

  try {
    response.locals.admin = verifyAdminToken(token);
    next();
  } catch {
    response.status(401).json({ message: 'Invalid or expired session.' });
  }
};
