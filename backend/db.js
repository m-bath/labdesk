const path = require('path');
const Database = require('better-sqlite3');

const db = new Database(path.join(__dirname, 'labdesk.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS tickets (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    requester   TEXT NOT NULL DEFAULT '',
    category    TEXT NOT NULL DEFAULT 'General',
    priority    TEXT NOT NULL DEFAULT 'Medium'
                  CHECK (priority IN ('Low', 'Medium', 'High')),
    status      TEXT NOT NULL DEFAULT 'Open'
                  CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Escalated')),
    notes       TEXT NOT NULL DEFAULT '',
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

module.exports = db;
