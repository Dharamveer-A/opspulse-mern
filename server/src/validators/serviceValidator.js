import { z } from 'zod';
import { ENVIRONMENTS, SERVICE_STATUSES } from '../models/Service.js';

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || /^https?:\/\/.+/i.test(val),
    'Repository URL must start with http:// or https://'
  );

export const createServiceSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  environment: z.enum(ENVIRONMENTS).default('production'),
  owner: z.string().trim().min(2, 'Owner must be at least 2 characters').max(60),
  status: z.enum(SERVICE_STATUSES).default('operational'),
  uptimePct: z.coerce.number().min(0).max(100).default(99.9),
  latencyMs: z.coerce.number().min(0).max(60000).default(45),
  repoUrl: optionalUrlSchema.optional().default(''),
  description: z.string().trim().max(400).optional().default(''),
});

export const updateServiceSchema = createServiceSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'At least one field must be provided for update'
);
