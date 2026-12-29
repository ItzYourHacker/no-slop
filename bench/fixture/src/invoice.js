// rows: [{ amount }], coupon: { percent } or null
export function invoiceTotal(rows, coupon) {
  var sum = 0
  rows.forEach(function (r) { sum += r.amount })
  if (coupon) sum = sum - coupon.percent / 100
  return sum
}
