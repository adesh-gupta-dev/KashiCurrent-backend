import { body, param, query } from 'express-validator';

const createAppointmentValidator = [
  body('electricianId').isUUID().withMessage('Electrician ID must be valid.'),
  body('appointmentDate').isISO8601().withMessage('Appointment date must be a valid ISO date.'),
  body('appointmentTime')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Appointment time must be in HH:MM format.'),
  body('serviceType').trim().notEmpty().withMessage('Service type is required.'),
  body('issueDescription').trim().notEmpty().withMessage('Issue description is required.'),
  body('appointmentAddress').trim().notEmpty().withMessage('Appointment address is required.'),
];

const appointmentIdValidator = [
  param('id').isUUID().withMessage('Appointment ID must be valid.'),
];

const rescheduleAppointmentValidator = [
  ...appointmentIdValidator,
  body('appointmentDate').isISO8601().withMessage('Appointment date must be valid.'),
  body('appointmentTime')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Appointment time must be in HH:MM format.'),
];

const updateAppointmentStatusValidator = [
  ...appointmentIdValidator,
  body('status')
    .isIn(['PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED', 'CANCELLED'])
    .withMessage('Invalid appointment status.'),
];

const appointmentListValidator = [
  query('status')
    .optional()
    .isIn(['PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED', 'CANCELLED'])
    .withMessage('Invalid status filter.'),
];

export {
  createAppointmentValidator,
  appointmentIdValidator,
  rescheduleAppointmentValidator,
  updateAppointmentStatusValidator,
  appointmentListValidator,
};

export default {
  createAppointmentValidator,
  appointmentIdValidator,
  rescheduleAppointmentValidator,
  updateAppointmentStatusValidator,
  appointmentListValidator,
};

