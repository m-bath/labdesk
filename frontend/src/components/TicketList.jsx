import { useEffect, useState } from 'react';
import { api } from '../api.js';

const STATUS_FILTERS = ['All', 'Open', 'In Progress', 'Resolved', 'Escalated'];

export default function TicketList({ onOpen }) {
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .listTickets(filter === 'All' ? undefined : filter)
      .then((rows) => active && setTickets(rows))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [filter]);

  return (
    <section>
      <div className="toolbar">
        <h2>Tickets</h2>
        <div className="filters">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              className={`chip ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="muted">Loading…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && tickets.length === 0 && (
        <p className="muted">No tickets{filter !== 'All' ? ` with status "${filter}"` : ''}.</p>
      )}

      {!loading && !error && tickets.length > 0 && (
        <table className="ticket-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>Requester</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id} className="clickable" onClick={() => onOpen(t.id)}>
                <td>{t.id}</td>
                <td>{t.title}</td>
                <td>{t.requester || '—'}</td>
                <td>{t.category}</td>
                <td>
                  <span className={`badge priority-${t.priority.toLowerCase()}`}>
                    {t.priority}
                  </span>
                </td>
                <td>
                  <span className={`badge status-${t.status.replace(/\s+/g, '-').toLowerCase()}`}>
                    {t.status}
                  </span>
                </td>
                <td className="muted">{t.updated_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
