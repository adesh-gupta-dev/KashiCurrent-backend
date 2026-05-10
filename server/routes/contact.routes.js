import express from 'express';

import contactController from '../controllers/contact.controller.js';
import validateRequest from '../middleware/validate.middleware.js';
import { submitContactValidator } from '../validators/contact.validator.js';

const router = express.Router();

router.post('/', submitContactValidator, validateRequest, contactController.submitContactForm);

export default router;
