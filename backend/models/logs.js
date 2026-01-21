const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

// Database path
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'logs.db');
const JSON_PATH = path.join(DATA_DIR, 'logs.json');

// Ensure data directory and JSON fallback file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(JSON_PATH)) {
  fs.writeFileSync(JSON_PATH, JSON.stringify([]));
}

const readJson = () => {
  try {
    const raw = fs.readFileSync(JSON_PATH, 'utf8');
    return JSON.parse(raw) || [];
  } catch (e) {
    console.error('Failed to read logs.json:', e);
    return [];
  }
};

const writeJson = (items) => {
  try {
    fs.writeFileSync(JSON_PATH, JSON.stringify(items, null, 2));
    return true;
  } catch (e) {
    console.error('Failed to write logs.json:', e);
    return false;
  }
};

// Initialize connection
let db;
try {
  db = new sqlite3.Database(DB_PATH, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
    if (err) {
      console.error('Failed to open logs.db:', err);
    }
  });
} catch (e) {
  console.error('SQLite init error:', e);
}

// Ensure table exists (align with existing logs.db schema)
if (db) {
  db.serialize(() => {
    // Set safe pragmas for OneDrive/Windows environments
    db.run('PRAGMA busy_timeout=3000', function(err){ if (err) console.error('PRAGMA busy_timeout error:', err); });
    db.run('PRAGMA journal_mode=DELETE', function(err){ if (err) console.error('PRAGMA journal_mode error:', err); });
    db.run('PRAGMA synchronous=NORMAL', function(err){ if (err) console.error('PRAGMA synchronous error:', err); });
    db.run(
      `CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
        solar_kwh REAL,
        grid_kwh REAL,
        battery_percent REAL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,
      function(err){ if (err) console.error('CREATE TABLE logs error:', err); }
    );
  });
}

const model = {
  create: ({ timestamp, solar, grid, battery }) => new Promise((resolve) => {
    const ts = timestamp || new Date().toISOString();
    const solarVal = Number(solar) || 0;
    const gridVal = Number(grid) || 0;
    const battVal = Number(battery) || 0;
    const jsonRow = { id: Date.now(), timestamp: ts, solar: solarVal, grid: gridVal, battery: battVal };
    if (db) {
      db.run(
        'INSERT INTO "logs" (solar_kwh, grid_kwh, battery_percent, created_at) VALUES (?, ?, ?, ?)',
        [solarVal, gridVal, battVal, ts],
        function (err) {
          if (err) {
            console.error('SQLite insert error, falling back to JSON:', err);
            const items = readJson();
            items.unshift(jsonRow);
            writeJson(items);
            return resolve(jsonRow);
          }
          resolve({ id: this.lastID, timestamp: ts, solar: solarVal, grid: gridVal, battery: battVal });
        }
      );
    } else {
      const items = readJson();
      items.unshift(jsonRow);
      writeJson(items);
      resolve(jsonRow);
    }
  }),

  getAll: (limit = 100) => new Promise((resolve) => {
    const lim = Number.isFinite(limit) ? Math.max(1, Math.min(1000, parseInt(limit, 10))) : 100;
    if (db) {
      const sql = `SELECT "id " AS id, solar_kwh AS solar, grid_kwh AS grid, battery_percent AS battery, created_at AS timestamp FROM "logs" ORDER BY created_at DESC LIMIT ${lim}`;
      db.all(sql, [], (err, rows) => {
        if (err) {
          console.error('SQLite select error, falling back to JSON:', err);
          const items = readJson();
          return resolve(items.sort((a,b)=> (b.timestamp||'').localeCompare(a.timestamp||'' )).slice(0, lim));
        }
        resolve(rows || []);
      });
    } else {
      const items = readJson();
      resolve(items.sort((a,b)=> (b.timestamp||'').localeCompare(a.timestamp||'' )).slice(0, lim));
    }
  })
};

// Explicit JSON-only helpers for router fallback
model.createJson = ({ timestamp, solar, grid, battery }) => {
  const ts = timestamp || new Date().toISOString();
  const row = { id: Date.now(), timestamp: ts, solar: Number(solar) || 0, grid: Number(grid) || 0, battery: Number(battery) || 0 };
  const items = readJson();
  items.unshift(row);
  writeJson(items);
  return row;
};

model.getAllJson = (limit = 100) => {
  const lim = Number.isFinite(limit) ? Math.max(1, Math.min(1000, parseInt(limit, 10))) : 100;
  const items = readJson();
  return items.sort((a,b)=> (b.timestamp||'').localeCompare(a.timestamp||'' )).slice(0, lim);
};

// Clear all logs (DB first, with JSON fallback)
model.clear = () => new Promise((resolve) => {
  if (db) {
    db.run('DELETE FROM "logs"', [], function(err){
      if (err) {
        console.error('SQLite delete-all error, falling back to JSON:', err);
        writeJson([]);
        return resolve({ ok: true, source: 'json' });
      }
      // Also reset JSON to keep consistency
      writeJson([]);
      resolve({ ok: true, source: 'db', deleted: this.changes });
    });
  } else {
    writeJson([]);
    resolve({ ok: true, source: 'json' });
  }
});

model.clearJson = () => {
  writeJson([]);
  return { ok: true, source: 'json' };
};

module.exports = model;