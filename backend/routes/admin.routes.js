import express from 'express';
import {
  getPendingOperators,
  getAllOperators,
  getOperator,
  approveOperator,
  rejectOperator,
  getOperatorStats
} from '../controllers/admin.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { isAdmin } from '../middleware/role.middleware.js';

const router = express.Router();

// All routes require admin authentication
router.use(protect);
router.use(isAdmin);

// Operator management routes
router.get('/operators/stats', getOperatorStats);
router.get('/operators/pending', getPendingOperators);
router.get('/operators', getAllOperators);
router.get('/operators/:id', getOperator);
router.put('/operators/:id/approve', approveOperator);
router.put('/operators/:id/reject', rejectOperator);

export default router;
