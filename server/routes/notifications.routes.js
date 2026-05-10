import express from 'express';

import notificationController from '../controllers/notification.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validate.middleware.js';
import { notificationIdValidator } from '../validators/user.validator.js';

const router = express.Router();

router.use(authenticate);

router.get('/', notificationController.getMyNotifications);
router.patch('/:id/read', notificationIdValidator, validateRequest, notificationController.markNotificationAsRead);

export default router;

