import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';
import { config } from '../config/env.js';
import connectDB from '../config/db.js';
import Tour from '../models/Tour.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads', 'images');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Download image from URL
const downloadImage = (url, filepath) => {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath);
    
    https.get(url, (response) => {
      if (response.statusCode === 200) {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          resolve();
        });
      } else {
        reject(new Error(`Failed to download: ${response.statusCode}`));
      }
    }).on('error', reject);
  });
};

// Extract filename from URL
const getFilenameFromUrl = (url) => {
  if (url.includes('vercel-storage.com')) {
    // Vercel Blob URL format
    return url.split('/').pop().split('?')[0];
  } else if (url.includes('/uploads/images/')) {
    // Local URL format
    return url.split('/uploads/images/').pop();
  }
  return null;
};

// Sync production images to local
const syncImages = async () => {
  try {
    await connectDB();
    console.log('🔍 Finding tours with remote images...');
    
    const tours = await Tour.find({
      $or: [
        { coverImage: { $regex: 'vercel-storage.com' } },
        { 'images': { $elemMatch: { $regex: 'vercel-storage.com' } } }
      ]
    });
    
    console.log(`📦 Found ${tours.length} tours with remote images`);
    
    for (const tour of tours) {
      console.log(`\n🔄 Processing tour: ${tour.title}`);
      
      // Download cover image
      if (tour.coverImage && tour.coverImage.includes('vercel-storage.com')) {
        const filename = getFilenameFromUrl(tour.coverImage);
        if (filename) {
          const localPath = path.join(uploadsDir, filename);
          
          if (!fs.existsSync(localPath)) {
            try {
              console.log(`  📥 Downloading cover image: ${filename}`);
              await downloadImage(tour.coverImage, localPath);
              
              // Update database to use local URL
              const localUrl = `http://localhost:${config.port || 5000}/uploads/images/${filename}`;
              await Tour.findByIdAndUpdate(tour._id, { coverImage: localUrl });
              console.log(`  ✅ Updated cover image URL to local`);
            } catch (error) {
              console.error(`  ❌ Failed to download ${filename}:`, error.message);
            }
          } else {
            console.log(`  ⏭️  Cover image already exists locally`);
          }
        }
      }
      
      // Download additional images
      if (tour.images && tour.images.length > 0) {
        const updatedImages = [];
        
        for (const imageUrl of tour.images) {
          if (imageUrl.includes('vercel-storage.com')) {
            const filename = getFilenameFromUrl(imageUrl);
            if (filename) {
              const localPath = path.join(uploadsDir, filename);
              
              if (!fs.existsSync(localPath)) {
                try {
                  console.log(`  📥 Downloading image: ${filename}`);
                  await downloadImage(imageUrl, localPath);
                  
                  const localUrl = `http://localhost:${config.port || 5000}/uploads/images/${filename}`;
                  updatedImages.push(localUrl);
                  console.log(`  ✅ Downloaded and updated image URL`);
                } catch (error) {
                  console.error(`  ❌ Failed to download ${filename}:`, error.message);
                  updatedImages.push(imageUrl); // Keep original URL if download fails
                }
              } else {
                const localUrl = `http://localhost:${config.port || 5000}/uploads/images/${filename}`;
                updatedImages.push(localUrl);
                console.log(`  ⏭️  Image already exists locally`);
              }
            } else {
              updatedImages.push(imageUrl); // Keep original if can't extract filename
            }
          } else {
            updatedImages.push(imageUrl); // Keep local URLs as-is
          }
        }
        
        // Update tour images if any were modified
        if (updatedImages.length > 0) {
          await Tour.findByIdAndUpdate(tour._id, { images: updatedImages });
        }
      }
    }
    
    console.log('\n🎉 Image sync completed!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Sync failed:', error);
    process.exit(1);
  }
};

// Run the sync
syncImages();
