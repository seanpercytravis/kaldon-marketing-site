import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';

// Run after pnpm build. Test the static output visitors actually receive.
const readPage = (path) => readFileSync(new URL(`../dist/client/${path}index.html`, import.meta.url), 'utf8');
const contact = readPage('contact/');
const main = contact.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? '';
const footer = readPage('').match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';

test('contact offers an explicit email draft and a visible manual fallback', () => {
  assert.match(main, /href="mailto:team@datadenmedia\.com\?subject=Kaldon%20inquiry"/);
  assert.match(main, /Open email draft/);
  assert.match(main, /DataDen Media/);
  assert.match(main, /team@datadenmedia\.com<\//);
  assert.match(main, /copy the address/i);
  assert.doesNotMatch(main, /<form\b|Message sent|mailto:[^" ]+@kaldon\.io/i);
});

test('customers with accounts can reach native support', () => {
  assert.match(main, /href="https:\/\/app\.kaldon\.io\/login\?utm_source=marketing_site&(?:amp;|#38;)utm_medium=cta&(?:amp;|#38;)utm_campaign=contact_support"/);
  assert.match(main, /Support Chat/);
});

test('footer gives immediate ungated report access and tracks report intent', () => {
  assert.match(footer, /href="https:\/\/app\.kaldon\.io\/discover\/example-report\?utm_source=marketing_site&(?:amp;|#38;)utm_medium=cta&(?:amp;|#38;)utm_campaign=footer_example_report"/);
  assert.match(footer, /data-event="footer_example_report_click"/);
  assert.doesNotMatch(footer, /<form\b|mailto:[^" ]+@kaldon\.io|email_capture|Subscribe/i);
});
