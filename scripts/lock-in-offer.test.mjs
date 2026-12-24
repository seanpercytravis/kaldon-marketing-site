import { test } from 'node:test';
import assert from 'node:assert/strict';
import { campaignDisplayActive, fetchLockInTerms } from '../src/lib/lock-in-offer.mjs';

const active = { result: { data: { json: { monthlyAnalyses: 2, overageDescription: 'Extra full analyses are $39.99 each.', postAnalysisDescription: '0 included content credits; packs start at $19.' } } } };

test('marketing window ends after January 1 Pacific time', () => {
  assert.equal(campaignDisplayActive(Date.parse('2027-01-02T07:59:59.999Z')), true);
  assert.equal(campaignDisplayActive(Date.parse('2027-01-02T08:00:00Z')), false);
});

test('public offer lookup omits credentials and reads confirmed terms', async () => {
  const result = await fetchLockInTerms(async (url, options) => {
    assert.equal(url, 'https://app.kaldon.io/api/trpc/billing.scaleLockInOffer');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.cache, 'no-store');
    return { ok: true, json: async () => active };
  });
  assert.deepEqual(result, active.result.data.json);
});

test('unavailable or invalid offers fail closed', async () => {
  for (const body of [null, {}, { result: { data: { json: null } } }, { result: { data: { json: { monthlyAnalyses: 0 } } } }, { result: { data: { json: { monthlyAnalyses: 2 } } } }]) {
    assert.equal(await fetchLockInTerms(async () => ({ ok: true, json: async () => body })), null);
  }
  assert.equal(await fetchLockInTerms(async () => ({ ok: false })), null);
  assert.equal(await fetchLockInTerms(async () => { throw new Error('unavailable'); }), null);
});
