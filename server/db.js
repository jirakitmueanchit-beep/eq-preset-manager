const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = path.join(__dirname, 'presets.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS presets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      filter_type TEXT NOT NULL,
      center_freq_hz REAL NOT NULL,
      gain_db REAL NOT NULL,
      q_factor REAL NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.get('SELECT COUNT(*) AS count FROM presets', (err, row) => {
    if (!err && row && row.count === 0) {
      const seedStmt = db.prepare(`
        INSERT INTO presets (name, filter_type, center_freq_hz, gain_db, q_factor)
        VALUES (?, ?, ?, ?, ?)
      `);
      seedStmt.run('Room Mode Cut', 'Band-Pass', 125, -4.5, 3.2);
      seedStmt.run('Vocal Presence Boost', 'Peaking EQ', 2500, 3.0, 1.8);
      seedStmt.finalize();
    }
  });
});

module.exports = db;
