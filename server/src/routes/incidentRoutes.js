import { Router } from 'express';
import {
  listIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  addIncidentNote,
  deleteIncident,
} from '../controllers/incidentController.js';
import { validateBody } from '../middleware/validate.js';
import {
  createIncidentSchema,
  updateIncidentSchema,
  addIncidentNoteSchema,
} from '../validators/incidentValidator.js';

const router = Router();

router.get('/', listIncidents);
router.get('/:id', getIncidentById);
router.post('/', validateBody(createIncidentSchema), createIncident);
router.patch('/:id', validateBody(updateIncidentSchema), updateIncident);
router.post('/:id/notes', validateBody(addIncidentNoteSchema), addIncidentNote);
router.delete('/:id', deleteIncident);

export default router;
