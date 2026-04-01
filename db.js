const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'b2brepurpose.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    usage_count INTEGER DEFAULT 0,
    is_paid INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS ip_usage (
    ip TEXT PRIMARY KEY,
    usage_count INTEGER DEFAULT 0,
    last_used DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = db;
