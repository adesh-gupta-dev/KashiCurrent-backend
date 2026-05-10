import express from 'express';

import authController from '../controllers/auth.controller.js';
import validateRequest from '../middleware/validate.middleware.js';
import { authRateLimiter } from '../middleware/rate-limit.middleware.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { registerHomeownerValidator, registerElectricianValidator, loginValidator, forgotPasswordValidator, resetPasswordValidator, verifyEmailValidator } from '../validators/auth.validator.js';

const router = express.Router();

router.post('/homeowners/register', authRateLimiter, registerHomeownerValidator, validateRequest, authController.registerHomeowner);
router.post('/electricians/register', authRateLimiter, registerElectricianValidator, validateRequest, authController.registerElectrician);
router.post('/login', authRateLimiter, loginValidator, validateRequest, authController.login);
router.get('/verify-email', verifyEmailValidator, validateRequest, authController.verifyEmail);
router.post('/forgot-password', authRateLimiter, forgotPasswordValidator, validateRequest, authController.forgotPassword);
router.post('/reset-password', authRateLimiter, resetPasswordValidator, validateRequest, authController.resetPassword);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.getCurrentUser);

export default router;

