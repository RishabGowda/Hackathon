import express from 'express';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import * as detectionController from '../controllers/detectionController.js';

const router = express.Router();

router.use(protect);

router.post('/upload', upload.single('file'), detectionController.uploadAndDetect);
router.post('/live', detectionController.liveDetect);
router.get('/', detectionController.getDetections);
router.get('/:id', detectionController.getDetectionById);

export default router;
