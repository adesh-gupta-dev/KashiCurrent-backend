import { body } from 'express-validator';

const updateElectricianProfileValidator = [
  body('fullName').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Full name must be between 2 and 80 characters.'),
  body('phoneNumber').optional().trim().matches(/^\+?[0-9]{10,15}$/).withMessage('Phone number must be 10 to 15 digits and may start with +.'),
  body('experienceYears').optional().isInt({ min: 0, max: 60 }).withMessage('Experience years must be between 0 and 60.'),
  body('serviceArea').optional().trim().notEmpty().withMessage('Service area cannot be empty.'),
  body('latitude').optional().isFloat().withMessage('Latitude must be valid.'),
  body('longitude').optional().isFloat().withMessage('Longitude must be valid.'),
  body('skills').optional().isArray({ min: 1 }).withMessage('Skills must be a non-empty array.'),
  body('skills.*').optional().trim().notEmpty().withMessage('Skill cannot be empty.'),
  body('profileImage').optional().isURL().withMessage('Profile image must be a valid URL.'),
  body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters.'),
];

export {
  updateElectricianProfileValidator,
};

export default {
  updateElectricianProfileValidator,
};
