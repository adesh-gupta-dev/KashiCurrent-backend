import jwt from 'jsonwebtoken';

import env from '../config/env.js';

function generateAccessToken(payload) {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function generateEmailVerificationToken(payload) {
  return jwt.sign(payload, env.emailVerificationSecret, {
    expiresIn: env.emailVerificationExpiresIn,
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

function verifyEmailVerificationToken(token) {
  return jwt.verify(token, env.emailVerificationSecret);
}

export {
  generateAccessToken,
  generateEmailVerificationToken,
  verifyAccessToken,
  verifyEmailVerificationToken,
};

export default {
  generateAccessToken,
  generateEmailVerificationToken,
  verifyAccessToken,
  verifyEmailVerificationToken,
};

