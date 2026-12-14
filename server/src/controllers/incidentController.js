import { Incident } from '../models/Incident.js';
import { Service } from '../models/Service.js';
import { AppError } from '../utils/AppError.js';

export async function listIncidents(req, res) {
  const { status, severity, service, search } = req.query;
  const filter = {};

  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (service) filter.service = service;
  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { assignee: regex }];
  }

  const incidents = await Incident.find(filter)
    .populate('service', 'name slug environment status owner')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, count: incidents.length, data: incidents });
}

export async function getIncidentById(req, res) {
  const incident = await Incident.findById(req.params.id)
    .populate('service', 'name slug environment status owner')
    .lean();

  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  res.json({ success: true, data: incident });
}

export async function createIncident(req, res) {
  const serviceDoc = await Service.findById(req.body.service);
  if (!serviceDoc) {
    throw new AppError('Referenced service not found', 404);
  }

  const isResolved = req.body.status === 'resolved';
  const incident = await Incident.create({
    ...req.body,
    resolvedAt: isResolved ? new Date() : null,
    timeline: [
      {
        action: 'created',
        note: `Incident opened with severity ${req.body.severity}`,
        actor: req.body.assignee || 'On-call Engineer',
      },
    ],
  });

  await incident.populate('service', 'name slug environment status owner');
  res.status(201).json({ success: true, data: incident });
}

export async function updateIncident(req, res) {
  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  if (req.body.service && String(req.body.service) !== String(incident.service)) {
    const serviceDoc = await Service.findById(req.body.service);
    if (!serviceDoc) {
      throw new AppError('Referenced service not found', 404);
    }
  }

  const prevStatus = incident.status;
  const prevSeverity = incident.severity;
  const { note, actor, ...updatableFields } = req.body;

  Object.assign(incident, updatableFields);

  if (updatableFields.status === 'resolved' && prevStatus !== 'resolved') {
    incident.resolvedAt = new Date();
  } else if (updatableFields.status && updatableFields.status !== 'resolved') {
    incident.resolvedAt = null;
  }

  const changes = [];
  if (updatableFields.status && updatableFields.status !== prevStatus) {
    changes.push(`status: ${prevStatus} -> ${updatableFields.status}`);
  }
  if (updatableFields.severity && updatableFields.severity !== prevSeverity) {
    changes.push(`severity: ${prevSeverity} -> ${updatableFields.severity}`);
  }

  if (changes.length > 0 || note) {
    incident.timeline.push({
      action: changes.length > 0 ? 'updated' : 'note',
      note: [changes.join(', '), note].filter(Boolean).join(' — '),
      actor: actor || incident.assignee || 'Engineer',
    });
  }

  await incident.save();
  await incident.populate('service', 'name slug environment status owner');

  res.json({ success: true, data: incident });
}

export async function addIncidentNote(req, res) {
  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  incident.timeline.push({
    action: 'note',
    note: req.body.note,
    actor: req.body.actor || 'Engineer',
  });

  await incident.save();
  await incident.populate('service', 'name slug environment status owner');

  res.status(201).json({ success: true, data: incident });
}

export async function deleteIncident(req, res) {
  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  await incident.deleteOne();
  res.json({ success: true, message: 'Incident deleted successfully' });
}
