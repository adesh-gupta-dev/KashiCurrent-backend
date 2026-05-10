import { body } from 'express-validator';

const nameValidator = body('fullName')
  .trim()
  .notEmpty()
  .withMessage('Full name is required.')
  .isLength({ min: 2, max: 80 })
  .withMessage('Full name must be between 2 and 80 characters.');

const emailValidator = body('email')
  .trim()
  .isEmail()
  .withMessage('A valid email is required.')
  .normalizeEmail();

const passwordValidator = body('password')
  .isStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  })
  .withMessage('Password must be at least 8 characters and include uppercase, lowercase, number, and symbol.');

const phoneValidator = body('phoneNumber')
  .trim()
  .matches(/^\+?[0-9]{10,15}$/)
  .withMessage('Phone number must be 10 to 15 digits and may start with +.');

export {
  nameValidator,
  emailValidator,
  passwordValidator,
  phoneValidator,
};

export default {
  nameValidator,
  emailValidator,
  passwordValidator,
  phoneValidator,
};
