export function ServicesPanel({
  services,
  filters,
  onFilterChange,
  onEdit,
  onDelete,
  onQuickStatusChange,
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Service Inventory ({services.length})</h2>
        <div className="filters">
          <input
            className="input"
            placeholder="Search services or owners..."
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
          />
          <select
            className="select"
            value={filters.environment}
            onChange={(e) => onFilterChange({ ...filters, environment: e.target.value })}
          >
            <option value="">All Environments</option>
            <option value="production">production</option>
            <option value="staging">staging</option>
            <option value="development">development</option>
          </select>
          <select
            className="select"
            value={filters.status}
            onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
          >
            <option value="">All Statuses</option>
            <option value="operational">operational</option>
            <option value="degraded">degraded</option>
            <option value="outage">outage</option>
            <option value="maintenance">maintenance</option>
          </select>
        </div>
      </div>

      {services.length === 0 ? (
        <div className="empty-state">
          No services match your filters. Click <strong>+ Register Service</strong> to add one.
        </div>
      ) : (
        <div className="service-grid">
          {services.map((svc) => (
            <article key={svc._id} className="service-card">
              <div className="service-card-top">
                <div>
                  <h3 className="service-name">{svc.name}</h3>
                  <div className="service-meta">
                    {svc.environment} · Owner: {svc.owner}
                  </div>
                </div>
                <span className={`badge badge-${svc.status}`}>{svc.status}</span>
              </div>

              {svc.description && (
                <div className="service-meta" style={{ color: '#cbd5e1' }}>
                  {svc.description}
                </div>
              )}

              <div className="service-metrics">
                <span>
                  Uptime: <strong>{svc.uptimePct}%</strong>
                </span>
                <span>
                  Latency: <strong>{svc.latencyMs}ms</strong>
                </span>
                <span>
                  Active Incidents: <strong>{svc.activeIncidentCount || 0}</strong>
                </span>
              </div>

              <div
                className="actions"
                style={{ justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}
              >
                <select
                  aria-label={`Change status for ${svc.name}`}
                  className="select"
                  style={{ padding: '4px 8px', fontSize: '0.78rem' }}
                  value={svc.status}
                  onChange={(e) => onQuickStatusChange(svc._id, e.target.value)}
                >
                  <option value="operational">operational</option>
                  <option value="degraded">degraded</option>
                  <option value="outage">outage</option>
                  <option value="maintenance">maintenance</option>
                </select>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-sm" onClick={() => onEdit(svc)}>
                    Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => onDelete(svc)}>
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
