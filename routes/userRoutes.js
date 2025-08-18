import express from 'express';
import { RegisterUser, LoginUser, userProfile } from '../controllers/userController.js';
import {protect}  from '../middleware/authMiddlerware.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
const router = express.Router();

router.post('/register', rateLimiter, RegisterUser);
router.post('/login', rateLimiter, LoginUser);
router.get('/me', protect, userProfile);

export default router;
