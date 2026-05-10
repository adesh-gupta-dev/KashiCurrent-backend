import { body, param } from 'express-validator';

const createReviewValidator = [
  body('appointmentId').isUUID().withMessage('Appointment ID must be valid.'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
  body('comment').optional().trim().isLength({ max: 500 }).withMessage('Comment cannot exceed 500 characters.'),
];

const electricianReviewListValidator = [
  param('electricianId').isUUID().withMessage('Electrician ID must be valid.'),
];

export {
  createReviewValidator,
  electricianReviewListValidator,
};

export default {
  createReviewValidator,
  electricianReviewListValidator,
};

