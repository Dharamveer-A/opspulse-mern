import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Service } from '../src/models/Service.js';
import { Incident } from '../src/models/Incident.js';

const TEST_MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/opspulse_test';
const app = createApp();

beforeAll(async () => {
  await connectDB(TEST_MONGO_URI);
});

beforeEach(async () => {
  await Incident.deleteMany({});
  await Service.deleteMany({});
});

afterAll(async () => {
  await Incident.deleteMany({});
  await Service.deleteMany({});
  await disconnectDB();
});

describe('OpsPulse API', () => {
  test('GET /api/health returns connected status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.database).toBe('connected');
  });

  test('Service CRUD lifecycle + validation errors', async () => {
    // Reject invalid payload
    const badRes = await request(app).post('/api/services').send({ name: 'A' });
    expect(badRes.statusCode).toBe(400);
    expect(badRes.body.success).toBe(false);

    // Create valid service
    const createRes = await request(app).post('/api/services').send({
      name: 'Edge Router',
      environment: 'production',
      owner: 'Infra Team',
      status: 'operational',
      uptimePct: 99.95,
      latencyMs: 22,
    });
    expect(createRes.statusCode).toBe(201);
    expect(createRes.body.data.slug).toBe('edge-router');
    const serviceId = createRes.body.data._id;

    // Duplicate slug rejected with 409
    const dupRes = await request(app).post('/api/services').send({
      name: 'Edge Router',
      owner: 'Infra Team',
    });
    expect(dupRes.statusCode).toBe(409);

    // List services
    const listRes = await request(app).get('/api/services?environment=production');
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.count).toBe(1);

    // Update service
    const patchRes = await request(app).patch(`/api/services/${serviceId}`).send({
      status: 'degraded',
      latencyMs: 180,
    });
    expect(patchRes.statusCode).toBe(200);
    expect(patchRes.body.data.status).toBe('degraded');
    expect(patchRes.body.data.latencyMs).toBe(180);

    // Delete service
    const delRes = await request(app).delete(`/api/services/${serviceId}`);
    expect(delRes.statusCode).toBe(200);
  });

  test('Incident workflow, timeline tracking, deletion guard, and dashboard summary', async () => {
    const svcRes = await request(app).post('/api/services').send({
      name: 'Payment API',
      owner: 'Payments',
      status: 'degraded',
      uptimePct: 98.5,
      latencyMs: 240,
    });
    const serviceId = svcRes.body.data._id;

    // Create incident referencing nonexistent service -> 404
    const missingSvcRes = await request(app).post('/api/incidents').send({
      title: 'Missing service incident',
      description: 'Should fail cleanly with 404',
      service: '507f1f77bcf86cd799439011',
      severity: 'P1',
    });
    expect(missingSvcRes.statusCode).toBe(404);

    // Create valid incident
    const incRes = await request(app).post('/api/incidents').send({
      title: '502 errors on /charge endpoint',
      description: 'Upstream gateway timing out on burst traffic',
      service: serviceId,
      severity: 'P1',
      assignee: 'Dharamveer',
    });
    expect(incRes.statusCode).toBe(201);
    const incidentId = incRes.body.data._id;
    expect(incRes.body.data.timeline).toHaveLength(1);

    // Service delete should be blocked while linked incident exists
    const blockedDel = await request(app).delete(`/api/services/${serviceId}`);
    expect(blockedDel.statusCode).toBe(409);

    // Add timeline note
    const noteRes = await request(app).post(`/api/incidents/${incidentId}/notes`).send({
      note: 'Rolled back gateway config to v1.9',
      actor: 'Dharamveer',
    });
    expect(noteRes.statusCode).toBe(201);
    expect(noteRes.body.data.timeline).toHaveLength(2);

    // Resolve incident
    const resolveRes = await request(app).patch(`/api/incidents/${incidentId}`).send({
      status: 'resolved',
      resolutionNotes: 'Timeout limit increased and retry backoff applied',
    });
    expect(resolveRes.statusCode).toBe(200);
    expect(resolveRes.body.data.status).toBe('resolved');
    expect(resolveRes.body.data.resolvedAt).toBeTruthy();
    expect(resolveRes.body.data.timeline).toHaveLength(3);

    // Dashboard summary
    const dashRes = await request(app).get('/api/dashboard/summary');
    expect(dashRes.statusCode).toBe(200);
    expect(dashRes.body.data.totalServices).toBe(1);
    expect(dashRes.body.data.totalIncidents).toBe(1);
    expect(dashRes.body.data.activeIncidents).toBe(0);
    expect(dashRes.body.data.incidentSeverityCounts.P1).toBe(1);

    // Invalid ObjectId returns 400
    const badIdRes = await request(app).get('/api/incidents/not-an-id');
    expect(badIdRes.statusCode).toBe(400);
  });

  test('Unknown route returns 404 JSON error', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
