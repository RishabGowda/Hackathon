import express from 'express';
import { protect } from '../middleware/auth.js';
import * as analyticsController from '../controllers/analyticsController.js';

const router = express.Router();

router.use(protect);

router.get('/dashboard', analyticsController.getDashboard);
router.get('/summary', analyticsController.getAnalyticsSummary);
router.get('/defect-trends', analyticsController.getDefectTrends);
router.get('/production', analyticsController.getProduction);
router.get('/categories', analyticsController.getCategories);
router.get('/accuracy', analyticsController.getAccuracy);
router.get('/severity', analyticsController.getSeverity);

export default router;
