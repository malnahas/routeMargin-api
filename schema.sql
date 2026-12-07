CREATE TABLE IF NOT EXISTS loads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  route TEXT NOT NULL,
  total_miles REAL NOT NULL,
  gross_pay REAL NOT NULL,
  fuel_cost REAL NOT NULL,
  dispatch_fee REAL NOT NULL,
  net_profit REAL NOT NULL,
  pay_per_mile REAL NOT NULL,
  status_icon TEXT NOT NULL,
  saved_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  mpg REAL NOT NULL DEFAULT 10.0,
  fuel_price REAL NOT NULL DEFAULT 4.25,
  dispatch_fee REAL NOT NULL DEFAULT 10.0
);

INSERT OR IGNORE INTO settings (id, mpg, fuel_price, dispatch_fee)
VALUES (1, 10.0, 4.25, 10.0);