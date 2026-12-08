import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recommend, priorityOptions, sizeOptions } from '../../src/lib/recommend.ts';

test('every priority × size combination yields a complete recommendation', () => {
  for (const p of priorityOptions) for (const s of sizeOptions) {
    const r = recommend(p.id, s.id);
    assert.ok(r.plan, `${p.id}/${s.id} plan`);
    assert.ok(r.first.length > 0, `${p.id}/${s.id} first step`);
    assert.ok(r.why.length > 40);
    assert.match(r.indicative, /^R\d/);
    assert.ok(r.excludes.includes('Advertising spend'), 'ad spend always excluded');
  }
});

test('business size changes the recommendation for the same priority', () => {
  for (const p of priorityOptions) {
    const plans = new Set(sizeOptions.map((s) => recommend(p.id, s.id).plan.id));
    assert.equal(plans.size, 3, `${p.id} should map sizes to distinct plans`);
  }
});

test('enterprise always requires a quotation; small never does', () => {
  for (const p of priorityOptions) {
    assert.equal(recommend(p.id, 'enterprise').quote, true);
    assert.equal(recommend(p.id, 'small').quote, false);
    assert.match(recommend(p.id, 'enterprise').indicative, /quotation/);
  }
});

test('indicative price is derived from pricing data', () => {
  assert.equal(recommend('visibility', 'small').indicative, 'R1,500 once-off, then R1,499/month');
  assert.match(recommend('operation', 'enterprise').indicative, /from R7,499\/month/);
});

test('unknown inputs throw rather than guessing', () => {
  // @ts-expect-error invalid on purpose
  assert.throws(() => recommend('nope', 'small'));
});
