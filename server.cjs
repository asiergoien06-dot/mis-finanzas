const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 3000);
const TOKEN = process.env.API_TOKEN;
const PUBLIC = path.join(__dirname, 'public');
const DATA_DIR = process.env.FINANCE_DATA_DIR ? path.resolve(process.env.FINANCE_DATA_DIR) : path.join(__dirname, 'data');
const DB = path.join(DATA_DIR, 'transactions.json');

function readTransactions() { try { return JSON.parse(fs.readFileSync(DB, 'utf8')); } catch { return []; } }
function saveTransactions(rows) { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(DB, JSON.stringify(rows, null, 2)); }
function json(res, status, body) { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(JSON.stringify(body)); }
function validTransaction(value) {
  const amount = Number(value.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) return 'El importe debe ser mayor que 0 y razonable.';
  if (!['expense', 'income'].includes(value.type)) return 'El tipo debe ser expense o income.';
  if (typeof value.category !== 'string' || !value.category.trim() || value.category.length > 50) return 'Indica una categoría válida.';
  if (value.merchant && (typeof value.merchant !== 'string' || value.merchant.length > 80)) return 'Comercio no válido.';
  if (value.note && (typeof value.note !== 'string' || value.note.length > 240)) return 'Nota no válida.';
  if (value.occurredAt && (typeof value.occurredAt !== 'string' || Number.isNaN(Date.parse(value.occurredAt)) || Date.parse(value.occurredAt) > Date.now() + 300000)) return 'La fecha no es válida.';
  return null;
}
function addTransaction(input, source) {
  const rows = readTransactions();
  if (input.idempotencyKey) {
    const previous = rows.find((row) => row.idempotencyKey === input.idempotencyKey);
    if (previous) return { transaction: previous, duplicate: true };
  }
  const transaction = { id: crypto.randomUUID(), amount: Math.round(Number(input.amount) * 100) / 100, type: input.type,
    category: input.category.trim(), merchant: (input.merchant || '').trim(), note: (input.note || '').trim().slice(0, 240),
    occurredAt: input.occurredAt || new Date().toISOString(), source, idempotencyKey: input.idempotencyKey || null, createdAt: new Date().toISOString() };
  rows.push(transaction); saveTransactions(rows); return { transaction, duplicate: false };
}
function serveFile(res, pathname) {
  const requested = pathname === '/' ? '/index.html' : pathname;
  const file = path.normalize(path.join(PUBLIC, requested));
  if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return false;
  const types = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/manifest+json','.svg':'image/svg+xml' };
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'x-content-type-options': 'nosniff', 'cache-control': pathname === '/sw.js' ? 'no-cache' : 'public, max-age=3600' }); fs.createReadStream(file).pipe(res); return true;
}
function app(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method === 'GET' && url.pathname === '/health') return json(res, 200, { ok: true });
  if (url.pathname.startsWith('/api/') && req.headers.authorization !== `Bearer ${TOKEN}`) return json(res, 401, { error: 'No autorizado.' });
  if (req.method === 'GET' && url.pathname === '/api/transactions') return json(res, 200, readTransactions().sort((a,b) => b.occurredAt.localeCompare(a.occurredAt)));
  if (req.method === 'POST' && ['/api/transactions', '/api/shortcut/transactions'].includes(url.pathname)) {
    let raw = ''; req.on('data', c => { raw += c; if (raw.length > 10000) req.destroy(); });
    return req.on('end', () => { try { const input = JSON.parse(raw); const error = validTransaction(input); if (error) return json(res, 400, { error }); const result = addTransaction(input, url.pathname.includes('/shortcut/') ? 'iphone-shortcut' : 'manual'); json(res, result.duplicate ? 200 : 201, result); } catch { json(res, 400, { error: 'JSON no válido.' }); } });
  }
  if (req.method === 'GET' && serveFile(res, url.pathname)) return;
  json(res, 404, { error: 'No encontrado.' });
}
if (require.main === module) {
  if (!TOKEN) { console.error('Falta API_TOKEN. Define un token antes de iniciar la aplicación.'); process.exit(1); }
  http.createServer(app).listen(PORT, () => console.log(`Finanzas disponible en http://localhost:${PORT}`));
}
module.exports = { app, validTransaction, addTransaction };

