// node --test server/lib/assign.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { assignOne, resetCalc, unassignedEntry } from './assign.js';

const total = (entries) => Math.round(entries.reduce((s, e) => s + e.unitPrice * e.quantity, 0) * 100) / 100;
const open = (entries) => entries.filter((e) => e.unassigned);
const candy = { id: 'a', name: 'candy', price: 5 };
const cola = { id: 'b', name: 'cola', price: 35 };

test('5+5+5: one unit at a time until nothing is left', () => {
  let e = [unassignedEntry(5, 3)];
  for (let i = 0; i < 3; i++) e = assignOne(e, 5, candy);
  assert.equal(open(e).length, 0);
  assert.deepEqual([e.length, e[0].quantity, total(e)], [1, 3, 15]);
});

test('a big amount is broken down, keeping the total', () => {
  let e = assignOne([unassignedEntry(35, 1)], 35, { id: 'c', name: 'water', price: 10 });
  assert.deepEqual(open(e).map((x) => [x.unitPrice, x.quantity]), [[25, 1]]);
  assert.equal(total(e), 35);
});

test('an item pricier than the remainder takes only the remainder', () => {
  const e = assignOne([unassignedEntry(7, 1)], 7, cola);
  assert.deepEqual([open(e).length, e[0].unitPrice, total(e)], [0, 7, 7]);
});

test('decimals do not leave float dust', () => {
  const e = assignOne([unassignedEntry(0.3, 1)], 0.3, { id: 'd', name: 'x', price: 0.1 });
  assert.equal(open(e)[0].unitPrice, 0.2);
});

test('rejects an unknown line or a free item, without mutating input', () => {
  const start = [unassignedEntry(5, 1)];
  assert.equal(assignOne(start, 6, candy), null);
  assert.equal(assignOne(start, 5, { ...candy, price: 0 }), null);
  assignOne(start, 5, candy);
  assert.equal(start[0].quantity, 1);
});

test('reset restores typed amounts and keeps grid-picked items', () => {
  const picked = { itemId: 'p', itemName: 'picked', unitPrice: 5, quantity: 1 };
  let e = [picked, unassignedEntry(35, 1)];
  e = assignOne(e, 35, candy);
  assert.equal(e.length, 3); // calculator-assigned line never merges into the picked one
  assert.deepEqual(resetCalc(e, [{ unitPrice: 35, quantity: 1 }]), [picked, unassignedEntry(35, 1)]);
});
