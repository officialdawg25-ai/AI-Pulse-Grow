import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateEnquiry, clean } from '../../src/lib/enquiry.ts';

const valid = {
  type: 'assessment', name: 'Thandi M', email: 'thandi@example.co.za', businessName: 'Example Bakery',
  industry: 'Food', location: 'Durban', website: 'example.co.za', socials: '', offering: 'Bread and cakes',
  stage: 'Established and growing', objectives: 'More catering orders', challenges: '', budget: 'Not sure yet',
  services: ['Digital Visibility Audit'], consent: 'on',
};

test('accepts a valid enquiry and normalises the website', () => {
  const r = validateEnquiry(valid);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.data.website, 'https://example.co.za/');
});

test('reports each missing required field', () => {
  const r = validateEnquiry({});
  assert.equal(r.ok, false);
  if (!r.ok) for (const k of ['name', 'email', 'businessName', 'offering', 'objectives', 'budget', 'consent', 'type']) assert.ok(r.errors[k], k);
});

test('rejects bad email, unknown enums, bad URL and unknown services', () => {
  const r = validateEnquiry({ ...valid, email: 'nope', stage: 'x', website: 'javascript:alert(1)', services: ['Free money'] });
  assert.equal(r.ok, false);
  if (!r.ok) for (const k of ['email', 'stage', 'website', 'services']) assert.ok(r.errors[k], k);
});

test('requires explicit consent', () => {
  const r = validateEnquiry({ ...valid, consent: undefined });
  assert.equal(r.ok, false);
});

test('strips markup and control characters', () => {
  assert.equal(clean('<script>x</script>\u0007 hi', 100), 'scriptx/script hi');
});

test('rejects over-long input', () => {
  const r = validateEnquiry({ ...valid, name: 'a'.repeat(500) });
  assert.equal(r.ok, false);
});
