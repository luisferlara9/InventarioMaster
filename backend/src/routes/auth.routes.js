import express from 'express';
import { login, register, changePassword, getProfile } from '../controllers/auth.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.post('/change-password', authenticateToken, changePassword);
router.get('/profile', authenticateToken, getProfile);

export default router;
