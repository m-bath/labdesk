// Thin wrapper around the LabDesk REST API. All paths are relative;
// Vite proxies /api -> http://localhost:4000 in development.

async function request(path, options) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body && body.error) message = body.error;
    } catch {
      /* response had no JSON body */
    }
    throw new Error(message);
  }
  return res.json();
}

export const api = {
  listUsers: () => request('/api/users'),
  listTickets: (status) =>
    request(`/api/tickets${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  getTicket: (id) => request(`/api/tickets/${id}`),
  createTicket: (data) =>
    request('/api/tickets', { method: 'POST', body: JSON.stringify(data) }),
  updateTicket: (id, data) =>
    request(`/api/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};
