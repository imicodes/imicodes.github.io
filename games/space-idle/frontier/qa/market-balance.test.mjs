import test from 'node:test';
import assert from 'node:assert/strict';
import exchange from '../exchange.js';

test('same-station buy and sell cycles cannot increase credits', () => {
  for (const basePrice of [1, 5, 60, 500, 30000]) for (const quantity of [1, 10, 150, 9999]) {
    for (const start of [0.5, 1, 2]) {
      const price = multiplier => Math.max(1, Math.round(basePrice * multiplier));
      const buy = exchange.purchaseQuote(quantity, Infinity, start, price);
      assert.ok(exchange.salesQuote(quantity, buy.multiplier, price).total <= buy.total);
      const sell = exchange.salesQuote(quantity, start, price);
      assert.ok(exchange.purchaseQuote(quantity, Infinity, sell.multiplier, price).total >= sell.total);
    }
  }
});
test('selling a large stack is bounded once the quote reaches the floor', () => {
  let calls = 0;
  const sale = exchange.salesQuote(100000, 2, multiplier => { calls++; return Math.round(multiplier * 200); });
  assert.equal(sale.multiplier, 0.5);
  assert.ok(calls < 150);
});
