import { useEffect, useState } from 'react';
import { api } from '../api.js';

const PRIORITIES = ['Low', 'Medium', 'High'];

export default function NewTicketForm({ onCreated, onCancel }) {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    requester: '',
    category: 'General',
    priority: 'Medium',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Populate the requester dropdown from the AD users import.
  useEffect(() => {
    api
      .listUsers()
      .then(setUsers)
      .catch((err) => setError(err.message));
  }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const ticket = await api.createTicket(form);
      onCreated(ticket);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <section className="form-card">
      <h2>New Ticket</h2>
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>
          Title <span className="req">*</span>
          <input
            type="text"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="Short summary of the issue"
            autoFocus
          />
        </label>

        <label>
          Requester
          <select
            value={form.requester}
            onChange={(e) => update('requester', e.target.value)}
          >
            <option value="">— Select a user —</option>
            {users.map((u) => (
              <option key={u.SamAccountName} value={u.SamAccountName}>
                {u.Name}
              </option>
            ))}
          </select>
        </label>

        <div className="row">
          <label>
            Category
            <input
              type="text"
              value={form.category}
              onChange={(e) => update('category', e.target.value)}
              placeholder="e.g. Hardware, Software, Access"
            />
          </label>

          <label>
            Priority
            <select
              value={form.priority}
              onChange={(e) => update('priority', e.target.value)}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label>
          Description
          <textarea
            rows={5}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder="What's going on? Steps to reproduce, error messages, etc."
          />
        </label>

        <div className="actions">
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create Ticket'}
          </button>
        </div>
      </form>
    </section>
  );
}
