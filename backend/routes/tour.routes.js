import express from 'express';
import {
  getTours,
  getTour,
  createTour,
  updateTour,
  deleteTour,
  addReview,
  getFeaturedTours,
  getToursByCity,
  getDestinations
} from '../controllers/tour.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { isOperatorOrAdmin, isApprovedOperator } from '../middleware/role.middleware.js';

const router = express.Router();

// Public routes
router.get('/featured', getFeaturedTours);
router.get('/destinations', getDestinations);
router.get('/city/:city', getToursByCity);
router.get('/', getTours);
router.get('/:id', getTour);

// Protected routes
router.post('/:id/reviews', protect, addReview);

// Admin/Operator routes (operators must be approved)
router.post('/', protect, isApprovedOperator, createTour);
router.put('/:id', protect, isApprovedOperator, updateTour);
router.delete('/:id', protect, isApprovedOperator, deleteTour);

export default router;
