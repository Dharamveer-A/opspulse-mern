import { Service } from '../models/Service.js';
import { Incident } from '../models/Incident.js';

export const sampleServices = [
  {
    name: 'Auth Gateway API',
    slug: 'auth-gateway-api',
    environment: 'production',
    owner: 'Platform Security',
    status: 'operational',
    uptimePct: 99.98,
    latencyMs: 38,
    repoUrl: 'https://github.com/example/auth-gateway-api',
    description: 'Handles OAuth2 token issuance, session validation, and RBAC checks.',
  },
  {
    name: 'Checkout & Billing Worker',
    slug: 'checkout-billing-worker',
    environment: 'production',
    owner: 'Payments Squad',
    status: 'degraded',
    uptimePct: 99.21,
    latencyMs: 312,
    repoUrl: 'https://github.com/example/checkout-billing-worker',
    description: 'Processes subscription webhooks, invoice generation, and Stripe retries.',
  },
  {
    name: 'Telemetry Ingestion Pipeline',
    slug: 'telemetry-ingestion-pipeline',
    environment: 'production',
    owner: 'Observability Core',
    status: 'outage',
    uptimePct: 96.4,
    latencyMs: 1250,
    repoUrl: 'https://github.com/example/telemetry-ingestion-pipeline',
    description: 'Collects container metrics and distributed trace spans across clusters.',
  },
  {
    name: 'Staging Preview Provisioner',
    slug: 'staging-preview-provisioner',
    environment: 'staging',
    owner: 'DevEx Team',
    status: 'maintenance',
    uptimePct: 99.5,
    latencyMs: 95,
    repoUrl: 'https://github.com/example/staging-preview-provisioner',
    description: 'Spins up ephemeral PR preview environments on Kubernetes.',
  },
];

export async function seedDatabase({ reset = false } = {}) {
  if (!reset) {
    const existingCount = await Service.countDocuments();
    if (existingCount > 0) {
      return { seeded: false, services: existingCount, incidents: await Incident.countDocuments() };
    }
  } else {
    await Incident.deleteMany({});
    await Service.deleteMany({});
  }

  const createdServices = await Service.insertMany(sampleServices);
  const bySlug = new Map(createdServices.map((s) => [s.slug, s._id]));
  const now = Date.now();

  const sampleIncidents = [
    {
      title: 'Kafka consumer lag spike on eu-west telemetry partition',
      description:
        'Partition 4 consumer group stalled after schema registry timeout, delaying metric ingestion by ~12 minutes.',
      service: bySlug.get('telemetry-ingestion-pipeline'),
      severity: 'P1',
      status: 'investigating',
      assignee: 'Aarav Mehta',
      timeline: [
        {
          action: 'created',
          note: 'Alert triggered: consumer lag > 50,000 messages',
          actor: 'Alertmanager',
          createdAt: new Date(now - 55 * 60 * 1000),
        },
        {
          action: 'updated',
          note: 'status: open -> investigating — Restarted schema registry cache pod',
          actor: 'Aarav Mehta',
          createdAt: new Date(now - 35 * 60 * 1000),
        },
      ],
    },
    {
      title: 'Elevated p95 latency on Stripe webhook retry queue',
      description:
        'Database connection pool saturation caused retry worker latency to rise above 300ms.',
      service: bySlug.get('checkout-billing-worker'),
      severity: 'P2',
      status: 'mitigated',
      assignee: 'Neha Kapoor',
      resolutionNotes: 'Increased pool maxPoolSize from 10 to 25; monitoring queue drain.',
      timeline: [
        {
          action: 'created',
          note: 'Incident opened with severity P2',
          actor: 'Neha Kapoor',
          createdAt: new Date(now - 3 * 60 * 60 * 1000),
        },
        {
          action: 'updated',
          note: 'status: investigating -> mitigated — Pool size bumped in prod config',
          actor: 'Neha Kapoor',
          createdAt: new Date(now - 90 * 60 * 1000),
        },
      ],
    },
    {
      title: 'Scheduled K8s node drain for preview cluster upgrade',
      description: 'Routine control-plane upgrade from 1.30 to 1.31 on staging preview nodes.',
      service: bySlug.get('staging-preview-provisioner'),
      severity: 'P4',
      status: 'open',
      assignee: 'DevEx On-Call',
      timeline: [
        {
          action: 'created',
          note: 'Maintenance window started',
          actor: 'DevEx On-Call',
          createdAt: new Date(now - 45 * 60 * 1000),
        },
      ],
    },
    {
      title: 'Intermittent JWT JWKS cache miss on cold lambda start',
      description:
        'Cold starts fetched JWKS synchronously without in-memory stale-while-revalidate fallback.',
      service: bySlug.get('auth-gateway-api'),
      severity: 'P3',
      status: 'resolved',
      assignee: 'Dharamveer',
      resolutionNotes: 'Added 5-minute stale-while-revalidate JWKS cache and circuit breaker.',
      createdAt: new Date(now - 5 * 60 * 60 * 1000),
      resolvedAt: new Date(now - 4 * 60 * 60 * 1000),
      timeline: [
        {
          action: 'created',
          note: 'Incident opened with severity P3',
          actor: 'Dharamveer',
          createdAt: new Date(now - 5 * 60 * 60 * 1000),
        },
        {
          action: 'updated',
          note: 'status: open -> resolved — Deployed JWKS caching fix v2.4.1',
          actor: 'Dharamveer',
          createdAt: new Date(now - 4 * 60 * 60 * 1000),
        },
      ],
    },
  ];

  await Incident.insertMany(sampleIncidents);
  return { seeded: true, services: createdServices.length, incidents: sampleIncidents.length };
}
