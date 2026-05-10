import { body, param, query } from 'express-validator';

const updateHomeownerProfileValidator = [
  body('fullName').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Full name must be between 2 and 80 characters.'),
  body('phoneNumber').optional().trim().matches(/^\+?[0-9]{10,15}$/).withMessage('Phone number must be 10 to 15 digits and may start with +.'),
  body('address').optional().trim().notEmpty().withMessage('Address cannot be empty.'),
  body('latitude').optional().isFloat().withMessage('Latitude must be valid.'),
  body('longitude').optional().isFloat().withMessage('Longitude must be valid.'),
];

const searchElectriciansValidator = [
  query('latitude').optional().isFloat().withMessage('Latitude must be valid.'),
  query('longitude').optional().isFloat().withMessage('Longitude must be valid.'),
  query('radiusKm').optional().isFloat({ min: 1, max: 100 }).withMessage('Radius must be between 1 and 100 KM.'),
  query('skill').optional().trim().notEmpty().withMessage('Skill filter cannot be empty.'),
  query('serviceArea').optional().trim().notEmpty().withMessage('Service area filter cannot be empty.'),
];

const createComplaintValidator = [
  body('againstElectricianId').optional().isUUID().withMessage('againstElectricianId must be a valid UUID.'),
  body('againstUserId').optional().isUUID().withMessage('againstUserId must be a valid UUID.'),
  body('subject').trim().notEmpty().withMessage('Subject is required.'),
  body('description').trim().notEmpty().withMessage('Description is required.'),
];

const notificationIdValidator = [
  param('id').isUUID().withMessage('Notification ID must be valid.'),
];

export {
  updateHomeownerProfileValidator,
  searchElectriciansValidator,
  createComplaintValidator,
  notificationIdValidator,
};

export default {
  updateHomeownerProfileValidator,
  searchElectriciansValidator,
  createComplaintValidator,
  notificationIdValidator,
};
