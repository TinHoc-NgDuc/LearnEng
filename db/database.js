const fs = require('fs');
const path = require('path');

const DEFAULT_DB_PATH = path.join(__dirname, 'vocab.db');
const SEED_PATH = path.join(__dirname, '..', 'data', 'seed-vocab.json');

/**
 * Open a SQLite connection using better-sqlite3 if installed,
 * falling back to Node's built-in node:sqlite (Node >= 22.5).
 */
function openSqliteConnection(dbPath) {
  try {
    const BetterSqlite3 = require('better-sqlite3');
    const db = new BetterSqlite3(dbPath);
    return { db, driver: 'better-sqlite3' };
  } catch (err) {
    if (err && err.code !== 'MODULE_NOT_FOUND') {
      throw err;
    }
  }

  try {
    const { DatabaseSync } = require('node:sqlite');
    const rawDb = new DatabaseSync(dbPath);
    // Provide a better-sqlite3 compatible transaction(fn) helper
    rawDb.transaction = (fn) => {
      return (...args) => {
        rawDb.exec('BEGIN IMMEDIATE');
        try {
          const result = fn(...args);
          rawDb.exec('COMMIT');
          return result;
        } catch (txErr) {
          try {
            rawDb.exec('ROLLBACK');
          } catch (_) {
            // ignore rollback error
          }
          throw txErr;
        }
      };
    };
    return { db: rawDb, driver: 'node:sqlite' };
  } catch (sqliteErr) {
    const error = new Error(
      'No SQLite driver available. Run "npm install" to install better-sqlite3 or use Node.js >= 22.5 with node:sqlite.'
    );
    error.code = 'NO_SQLITE_DRIVER';
    throw error;
  }
}

function ensureColumn(db, tableName, columnName, definition) {
  const columns = db.prepare(`PRAGMA table_info(${tableName})`).all();
  const exists = columns.some((col) => col.name === columnName);
  if (!exists) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition};`);
  }
}

function createSchema(db) {
  try {
    db.exec('PRAGMA journal_mode = WAL;');
  } catch (_) {
    // ignore if WAL is unsupported in environment
  }
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      default_level TEXT NOT NULL DEFAULT 'B1',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      raw_entry TEXT UNIQUE NOT NULL,
      clean_word TEXT NOT NULL,
      sense_note TEXT NOT NULL DEFAULT '',
      level TEXT NOT NULL,
      ipa TEXT NOT NULL DEFAULT '',
      pos TEXT NOT NULL DEFAULT '',
      meaning TEXT NOT NULL,
      example TEXT NOT NULL DEFAULT '',
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      is_custom INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS word_progress (
      word_id INTEGER PRIMARY KEY,
      status TEXT NOT NULL DEFAULT 'new',
      correct_count INTEGER NOT NULL DEFAULT 0,
      wrong_count INTEGER NOT NULL DEFAULT 0,
      streak INTEGER NOT NULL DEFAULT 0,
      last_reviewed TEXT,
      FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS game_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      game_mode TEXT NOT NULL,
      sub_mode TEXT NOT NULL DEFAULT '',
      level TEXT NOT NULL DEFAULT 'ALL',
      score INTEGER NOT NULL DEFAULT 0,
      correct_answers INTEGER NOT NULL DEFAULT 0,
      total_questions INTEGER NOT NULL DEFAULT 0,
      accuracy REAL NOT NULL DEFAULT 0,
      duration_sec INTEGER NOT NULL DEFAULT 0,
      result_meta TEXT NOT NULL DEFAULT '{}',
      played_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe migrations for existing databases
  ensureColumn(db, 'words', 'topic_id', 'INTEGER REFERENCES topics(id) ON DELETE SET NULL');
  ensureColumn(db, 'words', 'is_custom', 'INTEGER NOT NULL DEFAULT 0');

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_words_level ON words(level);
    CREATE INDEX IF NOT EXISTS idx_words_clean_word ON words(clean_word);
    CREATE INDEX IF NOT EXISTS idx_words_topic_id ON words(topic_id);
    CREATE INDEX IF NOT EXISTS idx_game_scores_mode ON game_scores(game_mode, sub_mode);
  `);
}

function seedWordsIfEmpty(db, seedPath = SEED_PATH) {
  const row = db.prepare('SELECT COUNT(*) AS count FROM words').get();
  if (row && Number(row.count) > 0) {
    return 0;
  }

  if (!fs.existsSync(seedPath)) {
    return 0;
  }

  const raw = fs.readFileSync(seedPath, 'utf8');
  const entries = JSON.parse(raw);
  if (!Array.isArray(entries) || entries.length === 0) {
    return 0;
  }

  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO words (
      raw_entry, clean_word, sense_note, level, ipa, pos, meaning, example
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertAll = db.transaction((items) => {
    let inserted = 0;
    for (const item of items) {
      const info = insertStmt.run(
        String(item.raw_entry || '').trim(),
        String(item.clean_word || '').trim(),
        String(item.sense_note || '').trim(),
        String(item.level || '').trim(),
        String(item.ipa || '').trim(),
        String(item.pos || '').trim(),
        String(item.meaning || '').trim(),
        String(item.example || '').trim()
      );
      if (info && info.changes) {
        inserted += Number(info.changes);
      }
    }
    return inserted;
  });

  return insertAll(entries);
}

let cachedInstance = null;

function initDatabase(dbPath = DEFAULT_DB_PATH, seedPath = SEED_PATH) {
  const { db, driver } = openSqliteConnection(dbPath);
  createSchema(db);
  seedWordsIfEmpty(db, seedPath);
  return { db, driver };
}

function getDatabase() {
  if (!cachedInstance) {
    cachedInstance = initDatabase(DEFAULT_DB_PATH, SEED_PATH);
  }
  return cachedInstance.db;
}

module.exports = {
  DEFAULT_DB_PATH,
  SEED_PATH,
  initDatabase,
  getDatabase,
  seedWordsIfEmpty
};
