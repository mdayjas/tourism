import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { isOperatorOrAdmin } from '../middleware/role.middleware.js';
import {
  uploadImages,
  uploadBulkFile,
  handleImageUpload,
  handleBulkTourUpload,
  downloadTemplate,
  deleteImage
} from '../controllers/upload.controller.js';

const router = express.Router();

// Image upload routes
router.post('/images', protect, isOperatorOrAdmin, (req, res, next) => {
  uploadImages(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }
    next();
  });
}, handleImageUpload);

router.delete('/images/:filename', protect, isOperatorOrAdmin, deleteImage);

// Bulk upload routes
router.post('/bulk-tours', protect, isOperatorOrAdmin, (req, res, next) => {
  uploadBulkFile(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }
    next();
  });
}, handleBulkTourUpload);

// Template download
router.get('/template', downloadTemplate);

export default router;
