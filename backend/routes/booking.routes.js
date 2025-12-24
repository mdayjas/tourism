import express from 'express';
import {
  createBooking,
  getUserBookings,
  getBooking,
  updateBooking,
  cancelBooking,
  getAllBookings,
  getBookingStats,
  assignBookingToOperator,
  acceptBooking,
  rejectBooking,
  confirmBooking,
  getOperatorBookings
} from '../controllers/booking.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { isAdmin, isOperatorOrAdmin, isOperator } from '../middleware/role.middleware.js';

const router = express.Router();

// User routes
router.post('/', protect, createBooking);
router.get('/user', protect, getUserBookings);
router.get('/stats', protect, isOperatorOrAdmin, getBookingStats);

// Operator routes - get assigned bookings
router.get('/operator', protect, isOperator, getOperatorBookings);
router.put('/:id/accept', protect, isOperator, acceptBooking);
router.put('/:id/reject', protect, isOperator, rejectBooking);

// Admin routes
router.get('/', protect, isOperatorOrAdmin, getAllBookings);
router.put('/:id/assign', protect, isAdmin, assignBookingToOperator);
router.put('/:id/confirm', protect, isAdmin, confirmBooking);

// Common routes
router.get('/:id', protect, getBooking);
router.put('/:id', protect, updateBooking);
router.put('/:id/cancel', protect, cancelBooking);

export default router;
