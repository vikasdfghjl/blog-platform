import express from 'express';
import { RegisterUser, LoginUser, userProfile } from '../controllers/userController.js';
import {protect}  from '../middleware/authMiddlerware.js';
const router = express.Router();

router.post('/register', RegisterUser);
router.post('/login', LoginUser);
router.get('/me', protect, userProfile);

export default router;
