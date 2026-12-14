const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const baseMessage = payload?.error?.message || `Request failed (${res.status})`;
    const details = payload?.error?.details;
    if (Array.isArray(details) && details.length > 0) {
      const detailText = details.map((d) => `${d.path}: ${d.message}`).join('; ');
      throw new Error(`${baseMessage} — ${detailText}`);
    }
    throw new Error(baseMessage);
  }
  return payload;
}

export const api = {
  getDashboardSummary: () => request('/dashboard/summary'),
  listServices: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined)
    ).toString();
    return request(`/services${qs ? `?${qs}` : ''}`);
  },
  createService: (body) =>
    request('/services', { method: 'POST', body: JSON.stringify(body) }),
  updateService: (id, body) =>
    request(`/services/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteService: (id, force = false) =>
    request(`/services/${id}${force ? '?force=true' : ''}`, { method: 'DELETE' }),

  listIncidents: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined)
    ).toString();
    return request(`/incidents${qs ? `?${qs}` : ''}`);
  },
  createIncident: (body) =>
    request('/incidents', { method: 'POST', body: JSON.stringify(body) }),
  updateIncident: (id, body) =>
    request(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  addIncidentNote: (id, body) =>
    request(`/incidents/${id}/notes`, { method: 'POST', body: JSON.stringify(body) }),
  deleteIncident: (id) => request(`/incidents/${id}`, { method: 'DELETE' }),
};
