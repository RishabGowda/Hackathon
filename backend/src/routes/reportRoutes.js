import express from 'express';
import { protect } from '../middleware/auth.js';
import * as reportController from '../controllers/reportController.js';

const router = express.Router();

router.use(protect);

router.post('/generate', reportController.generateReport);
router.get('/', reportController.getReports);
router.get('/export/csv', reportController.exportCSV);
router.get('/activity-logs', reportController.getActivityLogs);

export default router;
