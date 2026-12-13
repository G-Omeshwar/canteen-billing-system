const MENU = [
  { id: 'biryani', name: 'Veg biryani', price: 120 },
  { id: 'dosa', name: 'Masala dosa', price: 60 },
  { id: 'tea', name: 'Tea', price: 15 }
];
const GST_RATE = 0.05;

function createBill(studentName, quantities) {
  const name = String(studentName || '').trim();
  if (!name) throw new Error('Student name is required.');
  const items = MENU.map(item => {
    const qty = Number(quantities?.[item.id] ?? 0);
    if (!Number.isInteger(qty) || qty < 0 || qty > 99) {
      throw new Error(`Quantity for ${item.name} must be a whole number from 0 to 99.`);
    }
    return { ...item, quantity: qty, amount: item.price * qty };
  }).filter(item => item.quantity > 0);
  if (!items.length) throw new Error('Select at least one item.');
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const gst = Math.round(subtotal * GST_RATE * 100) / 100;
  return { studentName: name, items, subtotal, gst, total: subtotal + gst };
}
module.exports = { MENU, GST_RATE, createBill };
