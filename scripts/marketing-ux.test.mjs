import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

// Run after `pnpm build`. Assert the customer-facing Astro output and tracked links.
const page = (route) => readFile(new URL(`../dist/client/${route}/index.html`, import.meta.url), 'utf8');

test('pricing presents one verified offer and no old plan chooser', async () => {
  const html = await page('pricing');
  assert.match(html, /Scale LOCK IN/);
  assert.match(html, /<h3[^>]*>Full analyses<\/h3>/);
  assert.match(html, /<h3[^>]*>Discovery scan attempts<\/h3>/);
  assert.match(html, /<p[^>]*>0<\/p>\s*<h3[^>]*>Content credits<\/h3>/);
  assert.match(html, /data-offer-fallback/);
  assert.match(html, /data-lock-in-entry/);
  assert.match(html, /data-event="pricing_final_cta"/);
  assert.doesNotMatch(html, /pricing-toggle|comparison-table|Most Popular|AggregateOffer/);
  for (const oldPrice of ['$149', '$299', '$499', '$1,499']) assert.ok(!html.includes(oldPrice));
});

test('homepage retains one primary hero decision, report proof, and demo', async () => {
  const html = await page('');
  const hero = html.match(/<section class="hero[\s\S]*?<\/section>/)?.[0];
  assert.ok(hero, 'homepage hero rendered');
  assert.equal((hero.match(/class="btn-primary/g) ?? []).length, 1);
  assert.match(hero, /data-event="hero_cta_click"/);
  assert.match(hero, /utm_campaign=home_hero/);
  assert.match(hero, /data-event="hero_example_report_click"/);
  assert.match(hero, /href="\/demo"/);
  assert.doesNotMatch(html, /AggregateOffer|Most Popular/);
});

test('shared selling links keep UTM campaigns and require a verified offer for coupon routing', async () => {
  for (const route of ['', 'pricing', 'features', 'how-it-works', 'use-cases/new-sellers']) {
    const html = await page(route);
    assert.match(html, /data-offer-href="https:\/\/app\.kaldon\.io\/pricing\?/);
    assert.match(html, /utm_source=marketing_site/);
    assert.match(html, /coupon=LOCK/);
  }
});

test('comparison pages and legacy plan guides point to the current offer', async () => {
  for (const route of ['vs/helium-10', 'vs/jungle-scout', 'vs/shopify', 'blog/helium-10-vs-jungle-scout-vs-kaldon', 'blog/true-cost-ecommerce-product-launch-2026']) {
    const html = await page(route);
    assert.ok(!/\$149\/mo|Kaldon Growth|2 free analyses|17-pricing\.webp/i.test(html), route);
    assert.ok(html.includes('href="/pricing"'), route);
    if (route.startsWith('vs/')) assert.ok(html.includes('data-offer-verified'), route);
  }
  const article = await page('blog/amazon-brand-strategy-product-ladder-framework-2026');
  assert.ok(article.includes('aria-label="Article date and current terms"'));
});

test('retired blog trials lead to pricing with original campaign intact', async () => {
  const article = await page('blog/amazon-brand-strategy-product-ladder-framework-2026');
  assert.ok(article.includes('app.kaldon.io/pricing?utm_source=marketing_site'));
  assert.ok(article.includes('utm_campaign=blog_amazon_brand_strategy_product_ladder_framework_2026'));
  assert.ok(!/start a free trial here/i.test(article));
});
