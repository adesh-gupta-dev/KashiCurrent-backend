import express from 'express';

import reviewController from '../controllers/review.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validate.middleware.js';
import { createReviewValidator, electricianReviewListValidator } from '../validators/review.validator.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

router.get('/electrician/:electricianId', electricianReviewListValidator, validateRequest, reviewController.getElectricianReviews);
router.post('/', authenticate, authorize(ROLES.HOMEOWNER), createReviewValidator, validateRequest, reviewController.createReview);

export default router;

