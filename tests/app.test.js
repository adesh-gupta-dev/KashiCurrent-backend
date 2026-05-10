import test from 'node:test';
import assert from 'node:assert/strict';

import request from 'supertest';

import app from '../server/app.js';

test('GET /health returns backend health payload', async () => {
  const response = await request(app)
    .get('/health')
    .expect(200);

  assert.equal(response.body.success, true);
  assert.equal(response.body.message, 'KashiCurrent backend is healthy.');
  assert.ok(response.body.timestamp);
});

test('unknown routes return the centralized 404 payload', async () => {
  const response = await request(app)
    .get('/api/route-that-does-not-exist')
    .expect(404);

  assert.equal(response.body.success, false);
  assert.match(response.body.message, /Route not found/i);
});
