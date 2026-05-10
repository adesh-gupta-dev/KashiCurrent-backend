import { body, query } from 'express-validator';

import { emailValidator, nameValidator, passwordValidator, phoneValidator } from './common.validator.js';

const registerHomeownerValidator = [
  nameValidator,
  emailValidator,
  phoneValidator,
  passwordValidator,
  body('address').optional({ values: 'falsy' }).trim().isLength({ min: 3 }).withMessage('Address must be at least 3 characters.'),
  body('latitude').optional().isFloat().withMessage('Latitude must be a valid number.'),
  body('longitude').optional().isFloat().withMessage('Longitude must be a valid number.'),
];

const registerElectricianValidator = [
  nameValidator,
  emailValidator,
  phoneValidator,
  passwordValidator,
  body('experienceYears')
    .isInt({ min: 0, max: 60 })
    .withMessage('Experience years must be between 0 and 60.'),
  body('serviceArea').optional({ values: 'falsy' }).trim().isLength({ min: 2 }).withMessage('Service area must be at least 2 characters.'),
  body('latitude').optional().isFloat().withMessage('Latitude must be a valid number.'),
  body('longitude').optional().isFloat().withMessage('Longitude must be a valid number.'),
  body('skills')
    .isArray({ min: 1 })
    .withMessage('At least one skill is required.'),
  body('skills.*').trim().notEmpty().withMessage('Skill cannot be empty.'),
  body('profileImage').optional({ values: 'falsy' }).isURL().withMessage('Profile image must be a valid URL.'),
  body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters.'),
];

const loginValidator = [
  emailValidator,
  body('password').notEmpty().withMessage('Password is required.'),
];

const forgotPasswordValidator = [
  emailValidator,
];

const resetPasswordValidator = [
  emailValidator,
  body('otp')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('OTP must be 6 digits.'),
  body('newPassword')
    .isStrongPassword({
      minLength: 8,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 1,
    })
    .withMessage('New password must be strong.'),
];

const verifyEmailValidator = [
  query('token').trim().notEmpty().withMessage('Verification token is required.'),
];

export {
  registerHomeownerValidator,
  registerElectricianValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  verifyEmailValidator,
};

export default {
  registerHomeownerValidator,
  registerElectricianValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  verifyEmailValidator,
};
