const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Open', 'In Progress', 'Resolved', 'Escalated'];

// Read a text file, honoring a leading byte-order mark. AD exports created
// with PowerShell's `Out-File` / `ConvertTo-Json` default to UTF-16 LE on
// Windows, so we detect the BOM instead of assuming UTF-8.
function readTextFile(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf[0] === 0xff && buf[1] === 0xfe) return buf.toString('utf16le').slice(1);
  if (buf[0] === 0xfe && buf[1] === 0xff) return buf.swap16().toString('utf16le').slice(1);
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) return buf.toString('utf8').slice(1);
  return buf.toString('utf8');
}

// --- Prepared statements -------------------------------------------------
const insertTicket = db.prepare(`
  INSERT INTO tickets (title, description, requester, category, priority, status, notes)
  VALUES (@title, @description, @requester, @category, @priority, @status, @notes)
`);
const listTickets = db.prepare(`SELECT * FROM tickets ORDER BY datetime(created_at) DESC, id DESC`);
const listByStatus = db.prepare(
  `SELECT * FROM tickets WHERE status = ? ORDER BY datetime(created_at) DESC, id DESC`
);
const getTicket = db.prepare(`SELECT * FROM tickets WHERE id = ?`);
const updateTicket = db.prepare(`
  UPDATE tickets
  SET status = @status, notes = @notes, updated_at = datetime('now')
  WHERE id = @id
`);

// --- Routes --------------------------------------------------------------

// AD users for the requester dropdown
app.get('/api/users', (req, res) => {
  try {
    const raw = readTextFile(path.join(__dirname, 'ad_users.json'));
    res.json(JSON.parse(raw));
  } catch (err) {
    console.error('Failed to load ad_users.json:', err.message);
    res.status(500).json({ error: 'Could not load ad_users.json' });
  }
});

// List all tickets, optionally ?status=Open
app.get('/api/tickets', (req, res) => {
  const { status } = req.query;
  if (status && !STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status filter: ${status}` });
  }
  const rows = status ? listByStatus.all(status) : listTickets.all();
  res.json(rows);
});

// Get one ticket
app.get('/api/tickets/:id', (req, res) => {
  const ticket = getTicket.get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
  res.json(ticket);
});

// Create a ticket
app.post('/api/tickets', (req, res) => {
  const { title, description, requester, category, priority } = req.body || {};

  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'title is required' });
  }
  if (priority && !PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: `Invalid priority: ${priority}` });
  }

  const payload = {
    title: title.trim(),
    description: (description || '').trim(),
    requester: (requester || '').trim(),
    category: (category || 'General').trim() || 'General',
    priority: priority || 'Medium',
    status: 'Open',
    notes: '',
  };

  const info = insertTicket.run(payload);
  res.status(201).json(getTicket.get(info.lastInsertRowid));
});

// Update a ticket's status and/or notes
app.patch('/api/tickets/:id', (req, res) => {
  const existing = getTicket.get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Ticket not found' });

  const { status, notes } = req.body || {};
  if (status !== undefined && !STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status: ${status}` });
  }

  updateTicket.run({
    id: existing.id,
    status: status !== undefined ? status : existing.status,
    notes: notes !== undefined ? notes : existing.notes,
  });

  res.json(getTicket.get(existing.id));
});

app.listen(PORT, () => {
  console.log(`LabDesk API listening on http://localhost:${PORT}`);
});
