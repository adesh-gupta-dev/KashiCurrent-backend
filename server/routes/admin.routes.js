import express from 'express';

import adminController from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validate.middleware.js';
import { blockStatusValidator, verifyElectricianValidator, complaintStatusValidator, analyticsQueryValidator } from '../validators/admin.validator.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/users', adminController.getUsers);
router.patch('/users/:id/block', blockStatusValidator, validateRequest, adminController.updateUserBlockStatus);
router.get('/electricians', adminController.getElectricians);
router.patch('/electricians/:id/block', blockStatusValidator, validateRequest, adminController.updateElectricianBlockStatus);
router.patch('/electricians/:id/verify', verifyElectricianValidator, validateRequest, adminController.updateElectricianVerification);
router.get('/appointments', adminController.getAppointments);
router.get('/complaints', adminController.getComplaints);
router.patch('/complaints/:id/status', complaintStatusValidator, validateRequest, adminController.updateComplaintStatus);
router.get('/analytics', analyticsQueryValidator, validateRequest, adminController.getAnalytics);

export default router;

