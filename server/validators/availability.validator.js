import { body, param } from 'express-validator';

const createAvailabilityValidator = [
  body('daysOfWeek')
    .isArray({ min: 1 })
    .withMessage('At least one day of week is required.'),
  body('daysOfWeek.*')
    .isIn(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'])
    .withMessage('Invalid day of week.'),
  body('startTime')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Start time must be in HH:MM format.'),
  body('endTime')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('End time must be in HH:MM format.'),
  body('timezone').optional().trim().notEmpty().withMessage('Timezone cannot be empty.'),
];

const updateAvailabilityValidator = [
  param('id').isUUID().withMessage('Availability slot ID must be valid.'),
  body('dayOfWeek')
    .optional()
    .isIn(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'])
    .withMessage('Invalid day of week.'),
  body('startTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Start time must be in HH:MM format.'),
  body('endTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('End time must be in HH:MM format.'),
  body('isActive').optional().isBoolean().withMessage('isActive must be boolean.'),
];

const availabilityIdValidator = [
  param('id').isUUID().withMessage('Availability slot ID must be valid.'),
];

export {
  createAvailabilityValidator,
  updateAvailabilityValidator,
  availabilityIdValidator,
};

export default {
  createAvailabilityValidator,
  updateAvailabilityValidator,
  availabilityIdValidator,
};

