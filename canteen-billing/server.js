const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { MENU, createBill } = require('./billing');
const PORT = Number(process.env.PORT || 3000);
const orders = [];
let nextOrder = 1001;
const publicDir = path.join(__dirname, 'public');

function send(res, status, data, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' });
  res.end(type.startsWith('application/json') ? JSON.stringify(data) : data);
}
function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 1e6) reject(new Error('Request body too large.')); });
    req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { reject(new Error('Request body must be valid JSON.')); } });
    req.on('error', reject);
  });
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'GET' && url.pathname === '/api/menu') return send(res, 200, MENU);
  if (req.method === 'GET' && url.pathname === '/api/orders') return send(res, 200, orders);
  if (req.method === 'POST' && url.pathname === '/api/orders') {
    try {
      const body = await readJson(req);
      const bill = createBill(body.studentName, body.quantities);
      const order = { id: `ORD-${nextOrder++}`, ...bill, createdAt: new Date().toISOString() };
      orders.push(order);
      return send(res, 201, { message: 'Order saved', order });
    } catch (error) { return send(res, 400, { error: error.message }); }
  }
  if (req.method === 'GET') {
    const requested = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\//, '');
    const file = path.resolve(publicDir, requested);
    if (!file.startsWith(publicDir + path.sep)) return send(res, 403, 'Forbidden', 'text/plain; charset=utf-8');
    fs.readFile(file, (err, content) => {
      if (err) return send(res, 404, 'Not found', 'text/plain; charset=utf-8');
      const ext = path.extname(file);
      const type = ({ '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' })[ext] || 'application/octet-stream';
      send(res, 200, content, type);
    });
    return;
  }
  send(res, 404, { error: 'Route not found' });
});
if (require.main === module) server.listen(PORT, () => console.log(`Canteen Billing running at http://localhost:${PORT}`));
module.exports = { server, orders };
