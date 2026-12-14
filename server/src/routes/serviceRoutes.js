import { Router } from 'express';
import {
  listServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from '../controllers/serviceController.js';
import { validateBody } from '../middleware/validate.js';
import { createServiceSchema, updateServiceSchema } from '../validators/serviceValidator.js';

const router = Router();

router.get('/', listServices);
router.get('/:id', getServiceById);
router.post('/', validateBody(createServiceSchema), createService);
router.patch('/:id', validateBody(updateServiceSchema), updateService);
router.delete('/:id', deleteService);

export default router;
