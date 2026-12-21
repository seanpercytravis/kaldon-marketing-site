import assert from 'node:assert/strict';
import { test } from 'node:test';

// Run against the built site using Wrangler's local Workers runtime.
const site = process.env.TIKTOK_SCAN_TEST_ORIGIN ?? 'http://127.0.0.1:8797';
const destination = 'https://app.kaldon.io/heroes?utm_source=organic-tiktok&utm_medium=social&utm_campaign=kaldon-launch';
const mobile = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1';

for (const path of ['/t', '/t/']) {
  for (const search of ['', '?returnTo=https%3A%2F%2Fexample.invalid&email=synthetic%40example.invalid&utm_source=spoof&coupon=LOCK%20IN&ttclid=synthetic']) {
    test(`TikTok bio ${path}${search ? ' with untrusted query' : ''}`, async () => {
      const response = await fetch(site + path + search, {
        redirect: 'manual',
        headers: { 'User-Agent': mobile, DNT: '1' },
      });
      assert.equal(response.status, 302);
      assert.equal(response.headers.get('location'), destination);
      assert.match(response.headers.get('cache-control') ?? '', /\bno-store\b/);
    });
  }
}
