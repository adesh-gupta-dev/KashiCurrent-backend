import { body, param, query } from 'express-validator';

const blockStatusValidator = [
  param('id').isUUID().withMessage('Resource ID must be valid.'),
  body('isBlocked').isBoolean().withMessage('isBlocked must be boolean.'),
];

const verifyElectricianValidator = [
  param('id').isUUID().withMessage('Electrician ID must be valid.'),
  body('isVerified').isBoolean().withMessage('isVerified must be boolean.'),
];

const complaintStatusValidator = [
  param('id').isUUID().withMessage('Complaint ID must be valid.'),
  body('status')
    .isIn(['OPEN', 'IN_REVIEW', 'RESOLVED', 'REJECTED'])
    .withMessage('Invalid complaint status.'),
];

const analyticsQueryValidator = [
  query('from').optional().isISO8601().withMessage('from must be a valid ISO date.'),
  query('to').optional().isISO8601().withMessage('to must be a valid ISO date.'),
];

export {
  blockStatusValidator,
  verifyElectricianValidator,
  complaintStatusValidator,
  analyticsQueryValidator,
};

export default {
  blockStatusValidator,
  verifyElectricianValidator,
  complaintStatusValidator,
  analyticsQueryValidator,
};

