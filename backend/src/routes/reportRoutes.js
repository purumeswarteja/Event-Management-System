import { Router } from 'express';
import { createReport, getMyReports } from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, createReport);
router.get('/my', protect, getMyReports);

export default router;
