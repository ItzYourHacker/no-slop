import test from 'node:test'
import assert from 'node:assert/strict'
import { cartTotal } from '../src/cart.js'

test('adds items', () => {
  assert.equal(cartTotal([{ price: 10, qty: 2 }], null), 20)
})

test('applies a 10% coupon', () => {
  assert.equal(cartTotal([{ price: 100, qty: 1 }], { percent: 10 }), 90)
})
