const menu = [{id:'biryani',name:'Veg biryani',price:120},{id:'dosa',name:'Masala dosa',price:60},{id:'tea',name:'Tea',price:15}];
const menuEl = document.querySelector('#menu');
menuEl.innerHTML = menu.map(item => `<div class="menu-row"><span>${item.name}</span><span>₹${item.price}</span><input class="qty" type="number" min="0" max="99" step="1" value="0" aria-label="${item.name} quantity" data-id="${item.id}"></div>`).join('');
const money = amount => `₹${Number(amount).toFixed(2)}`;
document.querySelector('#bill-form').addEventListener('submit', async event => {
  event.preventDefault();
  const message = document.querySelector('#message');
  const quantities = Object.fromEntries([...document.querySelectorAll('.qty')].map(input => [input.dataset.id, Number(input.value)]));
  try {
    const response = await fetch('/api/orders', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({studentName:document.querySelector('#studentName').value,quantities})});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to create bill');
    const order = data.order;
    document.querySelector('#bill').hidden = false;
    document.querySelector('#bill').innerHTML = `<h2>Bill ${order.id}</h2><p>${escapeHtml(order.studentName)}</p>${order.items.map(item=>`<div class="line"><span>${escapeHtml(item.name)} × ${item.quantity}</span><span>${money(item.amount)}</span></div>`).join('')}<hr><div class="line"><span>Subtotal</span><span>${money(order.subtotal)}</span></div><div class="line"><span>GST 5%</span><span>${money(order.gst)}</span></div><div class="line total"><span>Total</span><span>${money(order.total)}</span></div><p class="success">✓ Order saved</p>`;
    message.textContent = '';
  } catch (error) { message.textContent = error.message; }
});
function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
