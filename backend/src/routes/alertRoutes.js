import express from 'express';
import { protect } from '../middleware/auth.js';
import * as alertController from '../controllers/alertController.js';

const router = express.Router();

router.use(protect);

router.get('/', alertController.getAlerts);
router.get('/stats', alertController.getAlertStats);
router.patch('/:id/resolve', alertController.resolveAlert);

export default router;
