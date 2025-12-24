import express from 'express';
import { 
  register,
  registerOperator,
  login, 
  getMe, 
  updateProfile, 
  updatePassword,
  forgotPassword,
  resetPassword,
  verifyResetToken
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/register-operator', registerOperator);
router.post('/login', login);

// Password reset routes (public)
router.post('/forgot-password', forgotPassword);
router.get('/reset-password/:token', verifyResetToken);
router.put('/reset-password/:token', resetPassword);

// Protected routes
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, updatePassword);

export default router;
