// ==========================================================================
// YODY OMNICHANNEL E-COMMERCE SERVER (EC312 - UIT)
// Lightweight Node.js Server & RESTful API
// ==========================================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;

// In-memory data
let products = [];
try {
  products = JSON.parse(fs.readFileSync(path.join(ROOT, 'products_500.json'), 'utf8'));
  console.log(`Loaded ${products.length} products into server memory.`);
} catch (e) {
  console.error('Warning: could not load products_500.json:', e.message);
}

let orders = [];

// MIME Types
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.md': 'text/markdown; charset=utf-8'
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // ------------------------------------------------------------------------
  // REST API Endpoints
  // ------------------------------------------------------------------------
  if (pathname.startsWith('/api/')) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    // GET /api/products
    if (pathname === '/api/products' && method === 'GET') {
      const page = parseInt(parsedUrl.query.page, 10) || 1;
      const limit = parseInt(parsedUrl.query.limit, 10) || 24;
      const category = parsedUrl.query.category || 'all';
      const search = (parsedUrl.query.search || '').toLowerCase();

      let result = products;
      if (category !== 'all') {
        result = result.filter(p => p.category === category);
      }
      if (search) {
        result = result.filter(p => p.name.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search));
      }

      const total = result.length;
      const start = (page - 1) * limit;
      const data = result.slice(start, start + limit);

      res.writeHead(200);
      res.end(JSON.stringify({
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        products: data
      }));
      return;
    }

    // GET /api/products/:id
    if (pathname.match(/^\/api\/products\/\d+$/) && method === 'GET') {
      const id = parseInt(pathname.split('/')[3], 10);
      const prod = products.find(p => p.id === id);
      if (prod) {
        res.writeHead(200);
        res.end(JSON.stringify(prod));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Product not found' }));
      }
      return;
    }

    // GET /api/orders
    if (pathname === '/api/orders' && method === 'GET') {
      res.writeHead(200);
      res.end(JSON.stringify(orders));
      return;
    }

    // POST /api/orders
    if (pathname === '/api/orders' && method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const order = JSON.parse(body);
          order.id = order.id || `YD-${Date.now()}`;
          order.createdAt = new Date().toISOString();
          orders.unshift(order);

          // Deduct stock
          if (Array.isArray(order.items)) {
            order.items.forEach(it => {
              const p = products.find(prod => prod.id === it.id);
              if (p) {
                p.stock = Math.max(0, p.stock - it.quantity);
                p.sold += it.quantity;
              }
            });
          }

          res.writeHead(201);
          res.end(JSON.stringify({ success: true, order }));
        } catch (e) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
        }
      });
      return;
    }

    // GET /api/stats
    if (pathname === '/api/stats' && method === 'GET') {
      const totalSku = products.length;
      const totalStock = products.reduce((sum, p) => sum + (p.stock || 0), 0);
      const totalRev = orders.reduce((sum, o) => sum + (o.total || 0), 0);
      res.writeHead(200);
      res.end(JSON.stringify({
        totalSku,
        totalStock,
        totalOrders: orders.length,
        totalRevenue: totalRev
      }));
      return;
    }

    // 404 for unknown API
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Endpoint not found' }));
    return;
  }

  // ------------------------------------------------------------------------
  // Static File Serving
  // ------------------------------------------------------------------------
  let filePath = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
  // URL decode path for unicode filenames (like YODY_500_SAN_PHAM_CO_HINH_ANH.xlsx)
  try {
    filePath = decodeURIComponent(filePath);
  } catch (e) {}

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 YODY E-COMMERCE SERVER RUNNING AT:`);
  console.log(`   👉 http://localhost:${PORT}`);
  console.log(`   👉 Đồ án môn học EC312 - UIT (GVHD: ThS. Trình Trọng Tín)`);
  console.log(`   👉 Dữ liệu: 500 Sản phẩm YODY & File Excel nhúng ảnh`);
  console.log(`====================================================`);
});
