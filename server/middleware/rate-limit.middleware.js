import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import env from '../config/env.js';
import { verifyAccessToken } from '../utils/token.js';

function getAccessTokenFromRequest(req) {
  const bearerToken = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : null;
  return bearerToken || req.cookies?.token || null;
}

function keyByUserOrIp(req) {
  const token = getAccessTokenFromRequest(req);

  if (token) {
    try {
      const payload = verifyAccessToken(token);

      if (payload?.sub && payload?.role) {
        return `${payload.role}:${payload.sub}`;
      }
    } catch {
      // Fall back to IP-based limiting when token is missing/invalid.
    }
  }

  return ipKeyGenerator(req.ip, 56);
}

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.nodeEnv === 'production' ? 20 : 200,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: keyByUserOrIp,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});

const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.nodeEnv === 'production' ? 300 : 5000,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: keyByUserOrIp,
  skip: (req) => req.path === '/health',
  message: {
    success: false,
    message: 'Too many requests. Please slow down and try again later.',
  },
});

export {
  authRateLimiter,
  apiRateLimiter,
};

export default {
  authRateLimiter,
  apiRateLimiter,
};
