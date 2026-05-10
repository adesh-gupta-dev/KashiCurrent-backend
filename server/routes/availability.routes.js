import express from 'express';

import availabilityController from '../controllers/availability.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validate.middleware.js';
import { createAvailabilityValidator, updateAvailabilityValidator, availabilityIdValidator } from '../validators/availability.validator.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

router.get('/electrician/:electricianId', availabilityController.getElectricianAvailability);

router.use(authenticate, authorize(ROLES.ELECTRICIAN));

router.get('/my-slots', availabilityController.getMyAvailability);
router.post('/', createAvailabilityValidator, validateRequest, availabilityController.createAvailability);
router.put('/:id', updateAvailabilityValidator, validateRequest, availabilityController.updateAvailability);
router.delete('/:id', availabilityIdValidator, validateRequest, availabilityController.deleteAvailability);

export default router;

