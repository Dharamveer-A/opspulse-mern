import { Service } from '../models/Service.js';
import { Incident } from '../models/Incident.js';
import { AppError } from '../utils/AppError.js';

function toSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function listServices(req, res) {
  const { environment, status, search } = req.query;
  const filter = {};

  if (environment) filter.environment = environment;
  if (status) filter.status = status;
  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { owner: regex }, { description: regex }];
  }

  const [services, openCounts] = await Promise.all([
    Service.find(filter).sort({ updatedAt: -1 }).lean(),
    Incident.aggregate([
      { $match: { status: { $ne: 'resolved' } } },
      { $group: { _id: '$service', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(openCounts.map((item) => [String(item._id), item.count]));
  const data = services.map((svc) => ({
    ...svc,
    activeIncidentCount: countMap.get(String(svc._id)) || 0,
  }));

  res.json({ success: true, count: data.length, data });
}

export async function getServiceById(req, res) {
  const service = await Service.findById(req.params.id).lean();
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  const incidents = await Incident.find({ service: service._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  res.json({
    success: true,
    data: {
      ...service,
      incidents,
    },
  });
}

export async function createService(req, res) {
  const slug = toSlug(req.body.name);
  if (!slug) {
    throw new AppError('Service name must contain alphanumeric characters', 400);
  }

  const existing = await Service.findOne({ slug });
  if (existing) {
    throw new AppError(`A service with slug "${slug}" already exists`, 409);
  }

  const service = await Service.create({
    ...req.body,
    slug,
  });

  res.status(201).json({ success: true, data: service });
}

export async function updateService(req, res) {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  if (req.body.name && req.body.name !== service.name) {
    const nextSlug = toSlug(req.body.name);
    if (!nextSlug) {
      throw new AppError('Service name must contain alphanumeric characters', 400);
    }
    const conflict = await Service.findOne({ slug: nextSlug, _id: { $ne: service._id } });
    if (conflict) {
      throw new AppError(`A service with slug "${nextSlug}" already exists`, 409);
    }
    service.slug = nextSlug;
  }

  Object.assign(service, req.body);
  await service.save();

  res.json({ success: true, data: service });
}

export async function deleteService(req, res) {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  const linkedCount = await Incident.countDocuments({ service: service._id });
  const force = req.query.force === 'true';

  if (linkedCount > 0 && !force) {
    throw new AppError(
      `Cannot delete service with ${linkedCount} linked incident(s). Resolve or pass ?force=true.`,
      409
    );
  }

  if (linkedCount > 0 && force) {
    await Incident.deleteMany({ service: service._id });
  }

  await service.deleteOne();
  res.json({ success: true, message: 'Service deleted successfully' });
}
