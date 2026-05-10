import test from 'node:test';
import assert from 'node:assert/strict';

import { ROLES } from '../server/constants/roles.js';
import {
  generateAccessToken,
  generateEmailVerificationToken,
  verifyAccessToken,
  verifyEmailVerificationToken,
} from '../server/utils/token.js';

test('access tokens round-trip the auth payload', () => {
  const payload = {
    sub: 'user-123',
    role: ROLES.HOMEOWNER,
    email: 'user@example.com',
  };

  const token = generateAccessToken(payload);
  const decoded = verifyAccessToken(token);

  assert.equal(decoded.sub, payload.sub);
  assert.equal(decoded.role, payload.role);
  assert.equal(decoded.email, payload.email);
});

test('email verification tokens round-trip the verification payload', () => {
  const payload = {
    sub: 'electrician-123',
    role: ROLES.ELECTRICIAN,
    email: 'electrician@example.com',
  };

  const token = generateEmailVerificationToken(payload);
  const decoded = verifyEmailVerificationToken(token);

  assert.equal(decoded.sub, payload.sub);
  assert.equal(decoded.role, payload.role);
  assert.equal(decoded.email, payload.email);
});

test('verification tokens cannot be verified as access tokens', () => {
  const token = generateEmailVerificationToken({
    sub: 'user-999',
    role: ROLES.HOMEOWNER,
    email: 'user@example.com',
  });

  assert.throws(() => verifyAccessToken(token));
});
