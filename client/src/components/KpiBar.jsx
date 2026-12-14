export function KpiBar({ summary }) {
  if (!summary) return null;

  const {
    totalServices = 0,
    activeIncidents = 0,
    avgUptimePct = 100,
    avgLatencyMs = 0,
    mttrMinutes = 0,
    serviceStatusCounts = {},
    incidentSeverityCounts = {},
  } = summary;

  return (
    <section className="kpi-grid" aria-label="System metrics">
      <div className="kpi-card">
        <div className="kpi-label">Monitored Services</div>
        <div className="kpi-value">{totalServices}</div>
        <div className="kpi-sub">
          {serviceStatusCounts.operational || 0} operational ·{' '}
          {(serviceStatusCounts.degraded || 0) + (serviceStatusCounts.outage || 0)} impacted
        </div>
      </div>

      <div className="kpi-card">
        <div className="kpi-label">Active Incidents</div>
        <div className="kpi-value" style={{ color: activeIncidents > 0 ? '#fca5a5' : '#6ee7b7' }}>
          {activeIncidents}
        </div>
        <div className="kpi-sub">
          {incidentSeverityCounts.P1 || 0} P1 · {incidentSeverityCounts.P2 || 0} P2 total
        </div>
      </div>

      <div className="kpi-card">
        <div className="kpi-label">Avg Fleet Uptime</div>
        <div className="kpi-value">{avgUptimePct}%</div>
        <div className="kpi-sub">Mean p95 latency: {avgLatencyMs} ms</div>
      </div>

      <div className="kpi-card">
        <div className="kpi-label">Mean Time to Resolve</div>
        <div className="kpi-value">{mttrMinutes}m</div>
        <div className="kpi-sub">Across resolved incidents</div>
      </div>
    </section>
  );
}
