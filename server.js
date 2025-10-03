const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Database file (created automatically)
const DBSOURCE = path.join(__dirname, 'data.db');
const db = new sqlite3.Database(DBSOURCE, (err) => {
  if (err) {
    console.error(err.message);
    throw err;
  }
  console.log('Connected to SQLite database.');
});

// Load schema.sql to create tables if not exist
try {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schema, (err) => {
    if (err) {
      console.error('Schema load error', err);
    } else {
      console.log('Schema loaded/verified.');
    }
  });
} catch (e) {
  console.error('Could not load schema.sql', e);
}

// --- Health
app.get('/api/ping', (req, res) => res.json({ ok: true }));

// --- Products
app.get('/api/products', (req, res) => {
  db.all('SELECT * FROM products ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/products', (req, res) => {
  const { sku, name, unit_cost=0, unit_price=0, initial_qty=0 } = req.body;
  const sql = 'INSERT INTO products (sku,name,unit_cost,unit_price,initial_qty) VALUES (?,?,?,?,?)';
  db.run(sql, [sku,name,unit_cost,unit_price,initial_qty], function(err){
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

// --- Purchases
app.get('/api/purchases', (req, res) => {
  db.all('SELECT p.*, pr.sku, pr.name FROM purchases p LEFT JOIN products pr ON pr.id=p.product_id ORDER BY p.id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/purchases', (req, res) => {
  const { date, ref, product_id, qty, unit_cost } = req.body;
  const sql = 'INSERT INTO purchases (date,ref,product_id,qty,unit_cost) VALUES (?,?,?,?,?)';
  db.run(sql, [date||new Date().toISOString(), ref, product_id, qty, unit_cost], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    const moveSql = 'INSERT INTO stock_moves (date,product_id,type,qty,unit_cost,ref) VALUES (?,?,?,?,?,?)';
    db.run(moveSql, [date||new Date().toISOString(), product_id, 'IN', qty, unit_cost, ref]);
    res.json({ id: this.lastID });
  });
});

// --- Sales
app.get('/api/sales', (req, res) => {
  db.all('SELECT s.*, pr.sku, pr.name FROM sales s LEFT JOIN products pr ON pr.id=s.product_id ORDER BY s.id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/sales', (req, res) => {
  const { date, ref, product_id, qty, unit_price } = req.body;
  const sql = 'INSERT INTO sales (date,ref,product_id,qty,unit_price) VALUES (?,?,?,?,?)';
  db.run(sql, [date||new Date().toISOString(), ref, product_id, qty, unit_price], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    const moveSql = 'INSERT INTO stock_moves (date,product_id,type,qty,unit_cost,ref) VALUES (?,?,?,?,?,?)';
    db.run(moveSql, [date||new Date().toISOString(), product_id, 'OUT', qty, null, ref]);
    res.json({ id: this.lastID });
  });
});

// --- Inventory report
app.get('/api/inventory', (req, res) => {
  const sql = `
    SELECT p.id, p.sku, p.name, p.unit_cost, p.unit_price, p.initial_qty,
      IFNULL((SELECT SUM(qty) FROM stock_moves WHERE product_id=p.id AND type='IN'),0) as qty_in,
      IFNULL((SELECT SUM(qty) FROM stock_moves WHERE product_id=p.id AND type='OUT'),0) as qty_out
    FROM products p
    ORDER BY p.id DESC
  `;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const result = rows.map(r => {
      const onhand = (r.initial_qty || 0) + (r.qty_in || 0) - (r.qty_out || 0);
      return { ...r, qty_onhand: onhand, stock_value: onhand * (r.unit_cost || 0) };
    });
    res.json(result);
  });
});

// --- Journal
app.post('/api/journal', (req, res) => {
  const { date, ref, description, debit_account, debit_amount, credit_account, credit_amount, product_id, qty, unit_price } = req.body;
  const sql = `INSERT INTO journal (date,ref,description,debit_account,debit_amount,credit_account,credit_amount,product_id,qty,unit_price)
               VALUES (?,?,?,?,?,?,?,?,?,?)`;
  db.run(sql, [date||new Date().toISOString(),ref,description,debit_account,debit_amount,credit_account,credit_amount,product_id,qty,unit_price], function(err){
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

// --- Trial balance (very simple from journal)
app.get('/api/trialbalance', (req, res) => {
  const sql = `
    SELECT a.code, a.name,
      IFNULL(SUM(j.debit_amount),0) as total_debit,
      IFNULL(SUM(j.credit_amount),0) as total_credit
    FROM accounts a
    LEFT JOIN journal j ON (j.debit_account = a.code OR j.credit_account = a.code)
    GROUP BY a.id
  `;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Serve static client build if exists (for production serving)
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
