import express from 'express';
import authRoutes from './authRoutes.js';
import detectionRoutes from './detectionRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import alertRoutes from './alertRoutes.js';
import insightRoutes from './insightRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import settingsRoutes from './settingsRoutes.js';
import reportRoutes from './reportRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/detections', detectionRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/alerts', alertRoutes);
router.use('/insights', insightRoutes);
router.use('/notifications', notificationRoutes);
router.use('/settings', settingsRoutes);
router.use('/reports', reportRoutes);

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'Conveyor Anomaly API is running', timestamp: new Date() });
});

export default router;
