import express from 'express';
import { getDashboardStats, getSalesAnalytics } from '../controllers/dashboardController.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateUser);

router.get('/stats', getDashboardStats);
router.get('/analytics', getSalesAnalytics);

export default router;