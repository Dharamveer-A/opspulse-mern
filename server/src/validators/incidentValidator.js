import { z } from 'zod';
import { INCIDENT_SEVERITIES, INCIDENT_STATUSES } from '../models/Incident.js';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createIncidentSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(2000),
  service: z.string().trim().regex(objectIdRegex, 'Valid service ID is required'),
  severity: z.enum(INCIDENT_SEVERITIES).default('P2'),
  status: z.enum(INCIDENT_STATUSES).default('open'),
  assignee: z.string().trim().max(80).optional().default('Unassigned'),
  resolutionNotes: z.string().trim().max(2000).optional().default(''),
});

export const updateIncidentSchema = z
  .object({
    title: z.string().trim().min(3).max(140).optional(),
    description: z.string().trim().min(5).max(2000).optional(),
    service: z.string().trim().regex(objectIdRegex, 'Valid service ID is required').optional(),
    severity: z.enum(INCIDENT_SEVERITIES).optional(),
    status: z.enum(INCIDENT_STATUSES).optional(),
    assignee: z.string().trim().max(80).optional(),
    resolutionNotes: z.string().trim().max(2000).optional(),
    note: z.string().trim().max(500).optional(),
    actor: z.string().trim().max(80).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, 'At least one field must be provided for update');

export const addIncidentNoteSchema = z.object({
  note: z.string().trim().min(2, 'Timeline note must be at least 2 characters').max(500),
  actor: z.string().trim().max(80).optional().default('Engineer'),
});
