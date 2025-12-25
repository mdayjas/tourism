import multer from 'multer';
import path from 'path';
import fs from 'fs';
import xlsx from 'xlsx';
import asyncHandler from '../utils/asyncHandler.js';
import Tour from '../models/Tour.js';

// Check if running in serverless environment (Vercel)
const isServerless = process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME;

// For local development, use disk storage
let uploadsDir, imagesDir, bulkDir;
if (!isServerless) {
  uploadsDir = 'uploads';
  imagesDir = path.join(uploadsDir, 'images');
  bulkDir = path.join(uploadsDir, 'bulk');
  
  [uploadsDir, imagesDir, bulkDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

// Configure multer storage based on environment
let imageStorage, bulkStorage;

if (isServerless) {
  // Use memory storage for serverless (Vercel)
  imageStorage = multer.memoryStorage();
  bulkStorage = multer.memoryStorage();
} else {
  // Use disk storage for local development
  imageStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, imagesDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  });

  bulkStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, bulkDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  });
}

// File filter for images
const imageFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  }
  cb(new Error('Only image files (jpeg, jpg, png, gif, webp) are allowed!'));
};

// File filter for bulk uploads
const bulkFilter = (req, file, cb) => {
  const allowedTypes = /csv|xlsx|xls/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());

  if (extname) {
    return cb(null, true);
  }
  cb(new Error('Only CSV and Excel files (csv, xlsx, xls) are allowed!'));
};

// Multer upload instances
export const uploadImages = multer({
  storage: imageStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
}).array('images', 10); // Max 10 images

export const uploadBulkFile = multer({
  storage: bulkStorage,
  fileFilter: bulkFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
}).single('file');

// @desc    Upload images
// @route   POST /api/upload/images
// @access  Private (Operator/Admin)
export const handleImageUpload = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error('Please upload at least one image');
  }

  const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
  
  // Handle both disk storage (local) and memory storage (serverless)
  const imageUrls = req.files.map(file => {
    if (file.buffer) {
      // Memory storage (serverless) - return base64 data URI
      // NOTE: For production, you should upload to a cloud storage service (Cloudinary, S3, etc.)
      const base64 = file.buffer.toString('base64');
      const mimeType = file.mimetype;
      return {
        url: `data:${mimeType};base64,${base64}`,
        filename: `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`,
        originalName: file.originalname,
        size: file.size,
        isBase64: true
      };
    } else {
      // Disk storage (local)
      return {
        url: `${baseUrl}/uploads/images/${file.filename}`,
        filename: file.filename,
        originalName: file.originalname,
        size: file.size
      };
    }
  });

  res.status(200).json({
    success: true,
    message: `${req.files.length} image(s) uploaded successfully`,
    data: imageUrls
  });
});

// @desc    Upload and process bulk tours from CSV/Excel
// @route   POST /api/upload/bulk-tours
// @access  Private (Operator/Admin)
export const handleBulkTourUpload = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload a CSV or Excel file');
  }

  let tours = [];

  try {
    // Read the file - handle both disk storage (path) and memory storage (buffer)
    let workbook;
    if (req.file.buffer) {
      // Memory storage (serverless)
      workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    } else {
      // Disk storage (local)
      workbook = xlsx.readFile(req.file.path);
    }
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    if (data.length === 0) {
      res.status(400);
      throw new Error('The uploaded file is empty');
    }

    // Validate and transform data
    const errors = [];
    const validTours = [];

    data.forEach((row, index) => {
      const rowNum = index + 2; // Excel rows start at 1, plus header row

      // Required fields validation
      if (!row.title) {
        errors.push(`Row ${rowNum}: Title is required`);
        return;
      }
      if (!row.description) {
        errors.push(`Row ${rowNum}: Description is required`);
        return;
      }
      if (!row.city) {
        errors.push(`Row ${rowNum}: City is required`);
        return;
      }
      if (!row.country) {
        errors.push(`Row ${rowNum}: Country is required`);
        return;
      }
      if (!row.price || isNaN(parseFloat(row.price))) {
        errors.push(`Row ${rowNum}: Valid price is required`);
        return;
      }
      if (!row.duration || isNaN(parseFloat(row.duration))) {
        errors.push(`Row ${rowNum}: Valid duration is required`);
        return;
      }

      // Transform row to tour object
      const tour = {
        title: row.title,
        description: row.description,
        city: row.city,
        country: row.country,
        category: row.category || 'adventure',
        price: parseFloat(row.price),
        duration: parseFloat(row.duration),
        maxGroupSize: parseInt(row.maxGroupSize) || 15,
        coverImage: row.coverImage || 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800',
        images: row.images ? row.images.split('|').map(img => img.trim()) : [],
        highlights: row.highlights ? row.highlights.split('|').map(h => h.trim()) : [],
        included: row.included ? row.included.split('|').map(i => i.trim()) : [],
        notIncluded: row.notIncluded ? row.notIncluded.split('|').map(n => n.trim()) : [],
        languages: row.languages ? row.languages.split(',').map(l => l.trim()) : ['English'],
        meetingPoint: row.meetingPoint || '',
        featured: row.featured === 'true' || row.featured === true || row.featured === 1,
        availability: row.availability !== 'false' && row.availability !== false && row.availability !== 0,
        createdBy: req.user._id
      };

      validTours.push(tour);
    });

    if (errors.length > 0 && validTours.length === 0) {
      res.status(400);
      throw new Error(`Validation errors:\n${errors.join('\n')}`);
    }

    // Insert valid tours
    const insertedTours = await Tour.insertMany(validTours);

    // Clean up uploaded file (only for disk storage)
    if (req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(201).json({
      success: true,
      message: `${insertedTours.length} tour(s) imported successfully`,
      data: {
        imported: insertedTours.length,
        errors: errors.length > 0 ? errors : null,
        tours: insertedTours
      }
    });

  } catch (error) {
    // Clean up uploaded file on error (only for disk storage)
    if (req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    throw error;
  }
});

// @desc    Download sample CSV template for bulk upload
// @route   GET /api/upload/template
// @access  Public
export const downloadTemplate = asyncHandler(async (req, res) => {
  const template = [
    {
      title: 'Sample Tour Title',
      description: 'A detailed description of the tour experience',
      city: 'Mumbai',
      country: 'India',
      category: 'adventure',
      price: 2999,
      duration: 4,
      maxGroupSize: 15,
      coverImage: 'https://example.com/image.jpg',
      images: 'https://example.com/img1.jpg|https://example.com/img2.jpg',
      highlights: 'Highlight 1|Highlight 2|Highlight 3',
      included: 'Guide|Lunch|Transportation',
      notIncluded: 'Tips|Personal expenses',
      languages: 'English,Hindi',
      meetingPoint: 'Hotel pickup',
      featured: false,
      availability: true
    }
  ];

  const worksheet = xlsx.utils.json_to_sheet(template);
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, 'Tours');

  // Set column widths
  worksheet['!cols'] = [
    { wch: 25 }, // title
    { wch: 50 }, // description
    { wch: 15 }, // city
    { wch: 15 }, // country
    { wch: 12 }, // category
    { wch: 10 }, // price
    { wch: 10 }, // duration
    { wch: 12 }, // maxGroupSize
    { wch: 40 }, // coverImage
    { wch: 60 }, // images
    { wch: 40 }, // highlights
    { wch: 30 }, // included
    { wch: 30 }, // notIncluded
    { wch: 20 }, // languages
    { wch: 20 }, // meetingPoint
    { wch: 10 }, // featured
    { wch: 12 }, // availability
  ];

  const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

  res.setHeader('Content-Disposition', 'attachment; filename=tour_upload_template.xlsx');
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.send(buffer);
});

// @desc    Delete an uploaded image
// @route   DELETE /api/upload/images/:filename
// @access  Private (Operator/Admin)
export const deleteImage = asyncHandler(async (req, res) => {
  // In serverless environment, file deletion is not supported (files are in memory/cloud storage)
  if (isServerless) {
    res.status(400);
    throw new Error('File deletion not supported in serverless environment. Use cloud storage service.');
  }

  const { filename } = req.params;
  const filePath = path.join(imagesDir, filename);

  if (!fs.existsSync(filePath)) {
    res.status(404);
    throw new Error('Image not found');
  }

  fs.unlinkSync(filePath);

  res.status(200).json({
    success: true,
    message: 'Image deleted successfully'
  });
});
