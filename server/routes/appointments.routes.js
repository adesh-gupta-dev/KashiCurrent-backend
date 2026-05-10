import express from 'express';

import appointmentController from '../controllers/appointment.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validate.middleware.js';
import { createAppointmentValidator, appointmentIdValidator, rescheduleAppointmentValidator, updateAppointmentStatusValidator, appointmentListValidator } from '../validators/appointment.validator.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

router.use(authenticate);

router.get('/my', appointmentListValidator, validateRequest, appointmentController.getMyAppointments);
router.get('/:id', appointmentIdValidator, validateRequest, appointmentController.getAppointmentById);
router.post('/', authorize(ROLES.HOMEOWNER), createAppointmentValidator, validateRequest, appointmentController.createAppointment);
router.patch('/:id/reschedule', authorize(ROLES.HOMEOWNER, ROLES.ADMIN), rescheduleAppointmentValidator, validateRequest, appointmentController.rescheduleAppointment);
router.patch('/:id/status', authorize(ROLES.ELECTRICIAN, ROLES.ADMIN), updateAppointmentStatusValidator, validateRequest, appointmentController.updateAppointmentStatus);
router.patch('/:id/cancel', authorize(ROLES.HOMEOWNER, ROLES.ADMIN), appointmentIdValidator, validateRequest, appointmentController.cancelAppointment);

export default router;

