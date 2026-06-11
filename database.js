const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const databaseFile = process.env.DATABASE_FILE || './data/enquiries.sqlite';
const databasePath = path.resolve(process.cwd(), databaseFile);
const databaseDir = path.dirname(databasePath);

if (!fs.existsSync(databaseDir)) {
  fs.mkdirSync(databaseDir, { recursive: true });
}

const db = new sqlite3.Database(databasePath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      service TEXT,
      message TEXT NOT NULL,
      source TEXT DEFAULT 'website',
      ip_address TEXT,
      user_agent TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

function createEnquiry(enquiry) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO enquiries (name, phone, email, service, message, source, ip_address, user_agent)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      enquiry.name,
      enquiry.phone,
      enquiry.email || '',
      enquiry.service || '',
      enquiry.message,
      enquiry.source || 'website',
      enquiry.ip_address || '',
      enquiry.user_agent || ''
    ];

    db.run(sql, params, function onInsert(error) {
      if (error) return reject(error);
      resolve({ id: this.lastID, ...enquiry });
    });
  });
}

function listEnquiries(limit = 100) {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT id, name, phone, email, service, message, source, ip_address, created_at
       FROM enquiries
       ORDER BY datetime(created_at) DESC
       LIMIT ?`,
      [limit],
      (error, rows) => {
        if (error) return reject(error);
        resolve(rows);
      }
    );
  });
}

module.exports = { db, createEnquiry, listEnquiries };
