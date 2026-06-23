import { useState } from 'react';
import TicketList from './components/TicketList.jsx';
import NewTicketForm from './components/NewTicketForm.jsx';
import TicketDetail from './components/TicketDetail.jsx';

export default function App() {
  // Lightweight view routing — no router dependency needed for an MVP.
  // view is one of: 'list' | 'new' | 'detail'
  const [view, setView] = useState('list');
  const [selectedId, setSelectedId] = useState(null);

  function openDetail(id) {
    setSelectedId(id);
    setView('detail');
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 onClick={() => setView('list')}>🧪 LabDesk</h1>
        <nav>
          <button
            className={view === 'list' ? 'active' : ''}
            onClick={() => setView('list')}
          >
            Tickets
          </button>
          <button
            className={view === 'new' ? 'active' : ''}
            onClick={() => setView('new')}
          >
            + New Ticket
          </button>
        </nav>
      </header>

      <main className="app-main">
        {view === 'list' && <TicketList onOpen={openDetail} />}
        {view === 'new' && (
          <NewTicketForm
            onCreated={(ticket) => openDetail(ticket.id)}
            onCancel={() => setView('list')}
          />
        )}
        {view === 'detail' && selectedId != null && (
          <TicketDetail id={selectedId} onBack={() => setView('list')} />
        )}
      </main>
    </div>
  );
}
