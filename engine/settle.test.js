import test from 'node:test';
import assert from 'node:assert/strict';
import { settle } from './settle.js';

const pay = (payer, paise) => ({ what: 'x', payer, paise });

test('one person paid for three', () => {
  const r = settle({ people: ['Asha', 'Ravi', 'Meera'], expenses: [pay('Asha', 90000)] });
  assert.deepEqual(r.transfers, [
    { from: 'Ravi', to: 'Asha', paise: 30000 }, { from: 'Meera', to: 'Asha', paise: 30000 }]);
});

test('leftover paise are never lost', () => {
  const r = settle({ people: ['A', 'B', 'C'], expenses: [pay('A', 10000)] });
  assert.equal(r.balances.reduce((s, b) => s + b.paise, 0), 0);
  assert.deepEqual(r.balances.map(b => b.paise), [6666, -3333, -3333]);
});

test('transfers clear every balance, in fewer payments than people', () => {
  const people = ['A', 'B', 'C', 'D', 'E'];
  for (let seed = 1; seed <= 500; seed++) {
    const expenses = people.map((p, i) => pay(p, 1 + (seed * 7919 * (i + 3)) % 50021));
    const r = settle({ people, expenses });
    const left = Object.fromEntries(r.balances.map(b => [b.name, b.paise]));
    for (const t of r.transfers) { assert.ok(t.paise > 0); left[t.from] += t.paise; left[t.to] -= t.paise; }
    assert.ok(Object.values(left).every(v => v === 0));
    assert.ok(r.transfers.length < people.length);
  }
});

test('bad input gives a plain error', () => {
  for (const input of [
    { people: ['A'], expenses: [] },
    { people: ['A', 'A'], expenses: [] },
    { people: ['A', 'B'], expenses: [pay('Z', 100)] },
    { people: ['A', 'B'], expenses: [pay('A', 0)] },
    { people: ['A', 'B'], expenses: [pay('A', 1.5)] },
  ]) assert.equal(settle(input).ok, false);
});
