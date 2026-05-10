import express from 'express';

import authRoutes from './auth.routes.js';
import userRoutes from './users.routes.js';
import electricianRoutes from './electricians.routes.js';
import appointmentRoutes from './appointments.routes.js';
import reviewRoutes from './reviews.routes.js';
import notificationRoutes from './notifications.routes.js';
import availabilityRoutes from './availability.routes.js';
import adminRoutes from './admin.routes.js';
import contactRoutes from './contact.routes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/electricians', electricianRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/reviews', reviewRoutes);
router.use('/notifications', notificationRoutes);
router.use('/availability', availabilityRoutes);
router.use('/admin', adminRoutes);
router.use('/contact', contactRoutes);

export default router;
