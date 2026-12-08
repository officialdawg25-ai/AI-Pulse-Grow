import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../../functions/api/enquiry.ts';

const valid = {
  type: 'quotation', name: 'A Person', email: 'a@example.co.za', businessName: 'Biz', industry: 'Retail',
  location: 'Durban', offering: 'Shoes', stage: 'Established and growing', objectives: 'Grow', budget: 'Not sure yet',
  services: ['Digital Visibility Audit'], consent: true,
};
const req = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://site.test/api/enquiry', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://site.test', ...headers }, body: JSON.stringify(body) });

test('503 when no destination is configured — never a fake success', async () => {
  const r = await onRequestPost({ request: req(valid), env: {} });
  assert.equal(r.status, 503);
  assert.equal((await r.json()).code, 'not_configured');
});

test('422 with field errors for invalid input', async () => {
  const r = await onRequestPost({ request: req({ ...valid, email: 'bad' }), env: { ENQUIRY_WEBHOOK_URL: 'https://hook.test' } });
  assert.equal(r.status, 422);
  assert.ok((await r.json()).errors.email);
});

test('403 for cross-origin and "null" origin', async () => {
  for (const origin of ['https://evil.test', 'null']) {
    const r = await onRequestPost({ request: req(valid, { origin }), env: {} });
    assert.equal(r.status, 403, origin);
  }
});

test('400 when honeypot is filled; 415 for non-JSON', async () => {
  assert.equal((await onRequestPost({ request: req({ ...valid, company_url: 'x' }), env: {} })).status, 400);
  const form = new Request('https://site.test/api/enquiry', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: 'x' });
  assert.equal((await onRequestPost({ request: form, env: {} })).status, 415);
});

test('forwards validated data with token and returns a reference', async () => {
  const orig = globalThis.fetch;
  let sent: { url: string; auth: string | null; body: any } | undefined;
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    sent = { url, auth: new Headers(init.headers).get('authorization'), body: JSON.parse(String(init.body)) };
    return new Response('ok');
  }) as typeof fetch;
  try {
    const r = await onRequestPost({ request: req(valid), env: { ENQUIRY_WEBHOOK_URL: 'https://hook.test', ENQUIRY_WEBHOOK_TOKEN: 't' } });
    const body = await r.json();
    assert.equal(r.status, 200);
    assert.match(body.reference, /^APG-/);
    assert.equal(sent!.auth, 'Bearer t');
    assert.equal(sent!.body.enquiry.email, 'a@example.co.za');
    assert.equal(sent!.body.enquiry.company_url, undefined, 'honeypot field not forwarded');
  } finally { globalThis.fetch = orig; }
});

test('502 when the destination fails', async () => {
  const orig = globalThis.fetch;
  globalThis.fetch = (async () => new Response('no', { status: 500 })) as typeof fetch;
  try {
    const r = await onRequestPost({ request: req(valid), env: { ENQUIRY_WEBHOOK_URL: 'https://hook.test' } });
    assert.equal(r.status, 502);
  } finally { globalThis.fetch = orig; }
});

test('rate limit returns 429 after 5 submissions', async () => {
  const store = new Map<string, string>();
  const kv = { get: async (k: string) => store.get(k) ?? null, put: async (k: string, v: string) => { store.set(k, v); } };
  let last = 0;
  for (let i = 0; i < 6; i++) last = (await onRequestPost({ request: req(valid, { 'cf-connecting-ip': '1.2.3.4' }), env: { RATE_LIMIT: kv } })).status;
  assert.equal(last, 429);
});
