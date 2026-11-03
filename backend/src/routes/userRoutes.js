import { Router } from 'express';
import { getDashboardStats, getProfile, requestVerification } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/dashboard-stats', protect, getDashboardStats);
router.get('/profile', protect, getProfile);
router.post('/request-verification', protect, requestVerification);

export default router;
