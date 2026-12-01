import assert from 'node:assert/strict';
import test from 'node:test';

import track from '../netlify/functions/tracking.mjs';

function send(waybill, method = 'GET') {
  const url = new URL(encodeURIComponent(waybill), 'http://localhost/api/v1/tracking/');
  return track(new Request(url, { method }), { params: { waybill } });
}

test('normalizes a waybill and returns the in-transit record', async () => {
  const response = send(' demo-1001 ');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  assert.deepEqual(await response.json(), {
    trackingNumber: 'DEMO-1001',
    status: 'inTransit',
    updatedAt: '2026-10-26T10:30:00Z',
  });
});

test('returns the delivered record', async () => {
  const response = send('DEMO-1002');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'delivered');
});

test('distinguishes malformed and unknown waybills', async () => {
  const malformed = send('DEMO--1001');
  assert.equal(malformed.status, 400);
  assert.equal((await malformed.json()).error, 'invalid_waybill');

  const missing = send('DEMO-9999');
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error, 'waybill_not_found');
  assert.equal(missing.headers.get('access-control-allow-origin'), '*');
});

test('answers browser preflight and rejects writes', async () => {
  const preflight = send('DEMO-1001', 'OPTIONS');
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-methods'), 'GET, OPTIONS');
  assert.equal(await preflight.text(), '');

  const write = send('DEMO-1001', 'POST');
  assert.equal(write.status, 405);
  assert.equal(write.headers.get('allow'), 'GET, OPTIONS');
});
