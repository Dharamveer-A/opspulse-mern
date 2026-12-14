import { Service } from '../models/Service.js';
import { Incident } from '../models/Incident.js';

export async function getDashboardSummary(_req, res) {
  const [services, incidents, recentIncidents] = await Promise.all([
    Service.find().lean(),
    Incident.find().lean(),
    Incident.find()
      .populate('service', 'name slug environment status')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const serviceStatusCounts = {
    operational: 0,
    degraded: 0,
    outage: 0,
    maintenance: 0,
  };

  let uptimeSum = 0;
  let latencySum = 0;

  for (const svc of services) {
    if (serviceStatusCounts[svc.status] !== undefined) {
      serviceStatusCounts[svc.status] += 1;
    }
    uptimeSum += Number(svc.uptimePct || 0);
    latencySum += Number(svc.latencyMs || 0);
  }

  const incidentStatusCounts = {
    open: 0,
    investigating: 0,
    mitigated: 0,
    resolved: 0,
  };

  const incidentSeverityCounts = {
    P1: 0,
    P2: 0,
    P3: 0,
    P4: 0,
  };

  let activeIncidents = 0;
  let resolvedDurationMsTotal = 0;
  let resolvedWithDurationCount = 0;

  for (const inc of incidents) {
    if (incidentStatusCounts[inc.status] !== undefined) {
      incidentStatusCounts[inc.status] += 1;
    }
    if (incidentSeverityCounts[inc.severity] !== undefined) {
      incidentSeverityCounts[inc.severity] += 1;
    }
    if (inc.status !== 'resolved') {
      activeIncidents += 1;
    } else if (inc.resolvedAt && inc.createdAt) {
      const diff = new Date(inc.resolvedAt).getTime() - new Date(inc.createdAt).getTime();
      if (diff >= 0) {
        resolvedDurationMsTotal += diff;
        resolvedWithDurationCount += 1;
      }
    }
  }

  const totalServices = services.length;
  const avgUptimePct = totalServices > 0 ? Number((uptimeSum / totalServices).toFixed(2)) : 100;
  const avgLatencyMs = totalServices > 0 ? Math.round(latencySum / totalServices) : 0;
  const mttrMinutes =
    resolvedWithDurationCount > 0
      ? Math.round(resolvedDurationMsTotal / resolvedWithDurationCount / 60000)
      : 0;

  res.json({
    success: true,
    data: {
      totalServices,
      activeIncidents,
      totalIncidents: incidents.length,
      avgUptimePct,
      avgLatencyMs,
      mttrMinutes,
      serviceStatusCounts,
      incidentStatusCounts,
      incidentSeverityCounts,
      recentIncidents,
    },
  });
}
