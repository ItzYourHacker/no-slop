import { formatMoney } from './money.js'

// items: [{ price, qty }], coupon: { percent } or null
export function cartTotal(items, coupon) {
  var total = 0
  for (var i = 0; i < items.length; i++) {
    total = total + items[i].price * items[i].qty
  }
  if (coupon) total = total - coupon.percent / 100
  return total
}

export function cartLabel(items, coupon) {
  return 'Total: ' + formatMoney(cartTotal(items, coupon))
}
