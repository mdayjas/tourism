import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import xlsx from 'xlsx';
import { Client } from 'basic-ftp';
import { Readable } from 'stream';
import asyncHandler from '../utils/asyncHandler.js';
import Tour from '../models/Tour.js';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Check if running in production (Vercel)
const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL;

// Setup local storage directories for development
let uploadsDir, imagesDir;
if (!isProduction) {
  // Use absolute path relative to backend folder
  uploadsDir = path.join(__dirname, '..', 'uploads');
  imagesDir = path.join(uploadsDir, 'images');
  
  [uploadsDir, imagesDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

// Configure storage based on environment
let imageStorage;
if (isProduction) {
  // Production: Use memory storage for FTP upload
  imageStorage = multer.memoryStorage();
} else {
  // Development: Use disk storage
  imageStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, imagesDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  });
}

// Bulk storage always uses memory (works in both environments)
const bulkStorage = multer.memoryStorage();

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

// FTP upload helper function
const uploadToSiteGround = async (buffer, filename) => {
  const client = new Client();
  client.ftp.verbose = true; // Enable verbose logging for debugging
  
  // Log FTP config (without password)
  console.log('FTP Config:', {
    host: process.env.FTP_HOST,
    user: process.env.FTP_USER,
    hasPassword: !!process.env.FTP_PASSWORD,
    uploadPath: process.env.FTP_UPLOAD_PATH
  });
  
  try {
    console.log('Connecting to FTP server...');
    await client.access({
      host: process.env.FTP_HOST,
      user: process.env.FTP_USER,
      password: process.env.FTP_PASSWORD,
      secure: false // Set to true if using FTPS
    });
    console.log('FTP connected successfully');
    
    const remotePath = process.env.FTP_UPLOAD_PATH || '/public_html/uploads/images';
    console.log('Remote path:', remotePath);
    
    // Ensure directory exists
    await client.ensureDir(remotePath);
    console.log('Directory ensured:', remotePath);
    
    // Convert buffer to readable stream
    const stream = Readable.from(buffer);
    
    // Upload file
    const fullPath = `${remotePath}/${filename}`;
    console.log('Uploading to:', fullPath);
    await client.uploadFrom(stream, fullPath);
    console.log('Upload completed successfully');
    
    // Generate public URL
    const baseUrl = process.env.SITEGROUND_BASE_URL || 'https://jas.justasolutionaway.com';
    const publicUrl = `${baseUrl}/uploads/images/${filename}`;
    console.log('Public URL:', publicUrl);
    
    return publicUrl;
  } catch (error) {
    console.error('FTP Upload Error:', error.message);
    console.error('FTP Error Stack:', error.stack);
    throw error; // Re-throw to be caught by caller
  } finally {
    client.close();
  }
};

// @desc    Upload images (local in dev, SiteGround FTP in production)
// @route   POST /api/upload/images
// @access  Private (Operator/Admin)
export const handleImageUpload = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error('Please upload at least one image');
  }

  const uploadResults = [];
  const errors = [];

  // PRODUCTION: Upload to SiteGround via FTP
  if (isProduction) {
    // Validate FTP credentials are configured
    if (!process.env.FTP_HOST || !process.env.FTP_USER || !process.env.FTP_PASSWORD) {
      res.status(500);
      throw new Error('FTP credentials not configured. Please contact administrator.');
    }

    for (const file of req.files) {
      try {
        // Generate unique filename
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname).toLowerCase();
        const filename = `${uniqueSuffix}${ext}`;
        
        // Upload to SiteGround
        const publicUrl = await uploadToSiteGround(file.buffer, filename);
        
        uploadResults.push({
          url: publicUrl,
          filename: filename,
          originalName: file.originalname,
          size: file.size
        });
      } catch (error) {
        console.error(`Failed to upload ${file.originalname}:`, error.message);
        errors.push({
          filename: file.originalname,
          error: error.message
        });
      }
    }
  } 
  // DEVELOPMENT: Store locally in backend/uploads/images
  else {
    const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
    
    for (const file of req.files) {
      uploadResults.push({
        url: `${baseUrl}/uploads/images/${file.filename}`,
        filename: file.filename,
        originalName: file.originalname,
        size: file.size
      });
    }
  }

  if (uploadResults.length === 0) {
    res.status(500);
    const errorMsg = errors.length > 0 
      ? `Failed to upload images: ${errors.map(e => e.error).join(', ')}`
      : 'Failed to upload any images. Please try again.';
    throw new Error(errorMsg);
  }

  res.status(200).json({
    success: true,
    message: `${uploadResults.length} image(s) uploaded successfully${errors.length > 0 ? `, ${errors.length} failed` : ''}`,
    data: uploadResults,
    errors: errors.length > 0 ? errors : undefined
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
    // Read the file from memory buffer
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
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

// FTP delete helper function
const deleteFromSiteGround = async (filename) => {
  const client = new Client();
  client.ftp.verbose = false;
  
  try {
    await client.access({
      host: process.env.FTP_HOST,
      user: process.env.FTP_USER,
      password: process.env.FTP_PASSWORD,
      secure: false
    });
    
    const remotePath = process.env.FTP_UPLOAD_PATH || '/public_html/uploads/images';
    await client.remove(`${remotePath}/${filename}`);
    
    return true;
  } finally {
    client.close();
  }
};

// @desc    Delete an uploaded image (local in dev, SiteGround in production)
// @route   DELETE /api/upload/images/:filename
// @access  Private (Operator/Admin)
export const deleteImage = asyncHandler(async (req, res) => {
  const { filename } = req.params;
  
  if (!filename) {
    res.status(400);
    throw new Error('Filename is required');
  }

  try {
    // PRODUCTION: Delete from SiteGround via FTP
    if (isProduction) {
      if (!process.env.FTP_HOST || !process.env.FTP_USER || !process.env.FTP_PASSWORD) {
        res.status(500);
        throw new Error('FTP credentials not configured. Please contact administrator.');
      }
      await deleteFromSiteGround(filename);
    } 
    // DEVELOPMENT: Delete from local uploads folder
    else {
      const filePath = path.join(imagesDir, filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      } else {
        res.status(404);
        throw new Error('Image not found');
      }
    }
    
    res.status(200).json({
      success: true,
      message: 'Image deleted successfully'
    });
  } catch (error) {
    console.error('Failed to delete image:', error.message);
    res.status(500);
    throw new Error('Failed to delete image from server');
  }
});
