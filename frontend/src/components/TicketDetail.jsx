import { useEffect, useState } from 'react';
import { api } from '../api.js';

const STATUSES = ['Open', 'In Progress', 'Resolved', 'Escalated'];

export default function TicketDetail({ id, onBack }) {
  const [ticket, setTicket] = useState(null);
  const [status, setStatus] = useState('Open');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [savedAt, setSavedAt] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getTicket(id)
      .then((t) => {
        if (!active) return;
        setTicket(t);
        setStatus(t.status);
        setNotes(t.notes || '');
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const updated = await api.updateTicket(id, { status, notes });
      setTicket(updated);
      setSavedAt(new Date().toLocaleTimeString());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="muted">Loading…</p>;
  if (error && !ticket) return <p className="error">{error}</p>;
  if (!ticket) return null;

  const dirty = status !== ticket.status || notes !== (ticket.notes || '');

  return (
    <section className="detail">
      <button className="link" onClick={onBack}>
        ← Back to tickets
      </button>

      <div className="detail-head">
        <h2>
          #{ticket.id} · {ticket.title}
        </h2>
        <span className={`badge priority-${ticket.priority.toLowerCase()}`}>
          {ticket.priority}
        </span>
      </div>

      <dl className="meta">
        <div>
          <dt>Requester</dt>
          <dd>{ticket.requester || '—'}</dd>
        </div>
        <div>
          <dt>Category</dt>
          <dd>{ticket.category}</dd>
        </div>
        <div>
          <dt>Created</dt>
          <dd>{ticket.created_at}</dd>
        </div>
        <div>
          <dt>Updated</dt>
          <dd>{ticket.updated_at}</dd>
        </div>
      </dl>

      {ticket.description && (
        <div className="block">
          <h3>Description</h3>
          <p className="description">{ticket.description}</p>
        </div>
      )}

      <div className="block">
        <h3>Manage</h3>
        {error && <p className="error">{error}</p>}

        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label>
          Notes
          <textarea
            rows={6}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add troubleshooting notes, resolution details, etc."
          />
        </label>

        <div className="actions">
          {savedAt && !dirty && <span className="muted">Saved at {savedAt}</span>}
          <button onClick={handleSave} disabled={saving || !dirty}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </section>
  );
}
