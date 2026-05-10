import express from 'express';

import userController from '../controllers/user.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validate.middleware.js';
import { updateHomeownerProfileValidator, searchElectriciansValidator, createComplaintValidator } from '../validators/user.validator.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

router.use(authenticate, authorize(ROLES.HOMEOWNER));

router.get('/profile', userController.getProfile);
router.put('/profile', updateHomeownerProfileValidator, validateRequest, userController.updateProfile);
router.get('/electricians/search', searchElectriciansValidator, validateRequest, userController.searchElectricians);
router.post('/complaints', createComplaintValidator, validateRequest, userController.createComplaint);

export default router;

