-- Accounts table
CREATE TABLE IF NOT EXISTS accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL -- Asset / Liability / Equity / Revenue / Expense
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  unit_cost REAL NOT NULL DEFAULT 0,
  unit_price REAL NOT NULL DEFAULT 0,
  initial_qty INTEGER NOT NULL DEFAULT 0
);

-- Purchases
CREATE TABLE IF NOT EXISTS purchases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  ref TEXT,
  product_id INTEGER,
  qty INTEGER NOT NULL,
  unit_cost REAL NOT NULL,
  FOREIGN KEY(product_id) REFERENCES products(id)
);

-- Sales
CREATE TABLE IF NOT EXISTS sales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  ref TEXT,
  product_id INTEGER,
  qty INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  FOREIGN KEY(product_id) REFERENCES products(id)
);

-- Journal
CREATE TABLE IF NOT EXISTS journal (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  ref TEXT,
  description TEXT,
  debit_account TEXT,
  debit_amount REAL,
  credit_account TEXT,
  credit_amount REAL,
  product_id INTEGER,
  qty INTEGER,
  unit_price REAL
);

-- Stock moves (IN / OUT)
CREATE TABLE IF NOT EXISTS stock_moves (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  product_id INTEGER,
  type TEXT NOT NULL, -- IN / OUT
  qty INTEGER NOT NULL,
  unit_cost REAL,
  ref TEXT,
  FOREIGN KEY(product_id) REFERENCES products(id)
);
