const test = require('node:test');
const assert = require('node:assert/strict');
const { createBill } = require('../billing');
test('calculates subtotal, 5 percent GST and total', () => {
  const bill = createBill('Ravi Kumar', { biryani: 2, dosa: 0, tea: 1 });
  assert.equal(bill.subtotal, 255); assert.equal(bill.gst, 12.75); assert.equal(bill.total, 267.75);
});
test('rejects missing student name', () => assert.throws(() => createBill('', { tea: 1 }), /Student name/));
test('rejects empty order', () => assert.throws(() => createBill('Ravi', {}), /at least one item/));
test('rejects invalid quantity', () => assert.throws(() => createBill('Ravi', { tea: -1 }), /whole number/));
