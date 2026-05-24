import express from 'express';
import { protect } from '../middleware/auth.js';
import * as insightController from '../controllers/insightController.js';

const router = express.Router();

router.use(protect);

router.get('/', insightController.getInsights);
router.get('/predictions', insightController.getPredictions);

export default router;
