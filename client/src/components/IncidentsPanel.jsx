export function IncidentsPanel({
  incidents,
  services,
  filters,
  onFilterChange,
  onSelectIncident,
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Incident Queue ({incidents.length})</h2>
        <div className="filters">
          <input
            className="input"
            placeholder="Search title or assignee..."
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
          />
          <select
            className="select"
            value={filters.status}
            onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
          >
            <option value="">All Statuses</option>
            <option value="open">open</option>
            <option value="investigating">investigating</option>
            <option value="mitigated">mitigated</option>
            <option value="resolved">resolved</option>
          </select>
          <select
            className="select"
            value={filters.severity}
            onChange={(e) => onFilterChange({ ...filters, severity: e.target.value })}
          >
            <option value="">All Severities</option>
            <option value="P1">P1</option>
            <option value="P2">P2</option>
            <option value="P3">P3</option>
            <option value="P4">P4</option>
          </select>
          <select
            className="select"
            value={filters.service}
            onChange={(e) => onFilterChange({ ...filters, service: e.target.value })}
          >
            <option value="">All Services</option>
            {services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {incidents.length === 0 ? (
        <div className="empty-state">
          No incidents found for the current filters.
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Severity</th>
                <th>Title</th>
                <th>Service</th>
                <th>Status</th>
                <th>Assignee</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((inc) => (
                <tr
                  key={inc._id}
                  className="clickable-row"
                  onClick={() => onSelectIncident(inc)}
                >
                  <td>
                    <span className={`badge badge-${inc.severity}`}>{inc.severity}</span>
                  </td>
                  <td>
                    <strong>{inc.title}</strong>
                  </td>
                  <td>{inc.service?.name || '—'}</td>
                  <td>
                    <span className={`badge badge-${inc.status}`}>{inc.status}</span>
                  </td>
                  <td>{inc.assignee || 'Unassigned'}</td>
                  <td className="service-meta">
                    {new Date(inc.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
