import express from 'express';

import electricianController from '../controllers/electrician.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validate.middleware.js';
import { updateElectricianProfileValidator } from '../validators/electrician.validator.js';
import { createComplaintValidator } from '../validators/user.validator.js';
import { searchElectriciansValidator } from '../validators/user.validator.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

router.get('/search', searchElectriciansValidator, validateRequest, electricianController.searchElectriciansPublic);

router.use(authenticate, authorize(ROLES.ELECTRICIAN));

router.get('/profile', electricianController.getProfile);
router.put('/profile', updateElectricianProfileValidator, validateRequest, electricianController.updateProfile);
router.get('/reviews', electricianController.getMyReviews);
router.post('/complaints', createComplaintValidator, validateRequest, electricianController.createComplaint);

export default router;
