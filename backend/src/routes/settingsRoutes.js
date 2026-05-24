import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import * as settingsController from '../controllers/settingsController.js';

const router = express.Router();

router.use(protect);

router.put('/profile', settingsController.updateProfile);
router.put('/preferences', settingsController.updateSettings);
router.get('/users', authorize('admin'), settingsController.getUsers);

export default router;
