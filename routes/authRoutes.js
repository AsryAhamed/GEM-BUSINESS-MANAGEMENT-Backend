import express from 'express';
import { login, logout, getUser } from '../controllers/authController.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', login);
router.post('/logout', logout);
router.get('/user', authenticateUser, getUser);

export default router;