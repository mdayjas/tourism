/**
 * Script to fix admin user in the database
 * Run with: node scripts/fix-admin.js
 * 
 * This script will:
 * 1. Find or create the admin user
 * 2. Ensure admin has correct role, isApproved, and status
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tripe';

// Define User schema inline to avoid import issues
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  password: { type: String, select: false },
  role: { type: String, enum: ['user', 'operator', 'admin'], default: 'user' },
  isApproved: { type: Boolean, default: false },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  businessName: String,
  phone: String,
  address: {
    city: String,
    state: String,
    country: String
  }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

const fixAdmin = async () => {
  try {
    console.log('Connecting to MongoDB:', MONGODB_URI.replace(/\/\/[^:]+:[^@]+@/, '//***:***@'));
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find admin user
    const adminEmail = 'admin@tripe.com';
    let admin = await User.findOne({ email: adminEmail });

    if (admin) {
      console.log('\n📋 Current admin user:');
      console.log('  - ID:', admin._id);
      console.log('  - Name:', admin.name);
      console.log('  - Email:', admin.email);
      console.log('  - Role:', admin.role);
      console.log('  - isApproved:', admin.isApproved);
      console.log('  - Status:', admin.status);

      // Fix admin if needed
      let needsUpdate = false;
      
      if (admin.role !== 'admin') {
        console.log('\n⚠️  Role is not "admin", fixing...');
        admin.role = 'admin';
        needsUpdate = true;
      }
      
      if (!admin.isApproved) {
        console.log('⚠️  isApproved is false, fixing...');
        admin.isApproved = true;
        needsUpdate = true;
      }
      
      if (admin.status !== 'approved') {
        console.log('⚠️  Status is not "approved", fixing...');
        admin.status = 'approved';
        needsUpdate = true;
      }

      if (needsUpdate) {
        await admin.save();
        console.log('\n✅ Admin user updated successfully!');
      } else {
        console.log('\n✅ Admin user is already correctly configured!');
      }
    } else {
      console.log('\n⚠️  Admin user not found, creating...');
      
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      
      admin = await User.create({
        name: 'Admin User',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        isApproved: true,
        status: 'approved'
      });
      
      console.log('✅ Admin user created successfully!');
      console.log('  - Email:', admin.email);
      console.log('  - Password: admin123');
    }

    // Also check for old wanderlust admin
    const oldAdmin = await User.findOne({ email: 'admin@wanderlust.com' });
    if (oldAdmin) {
      console.log('\n📋 Found old admin@wanderlust.com user');
      console.log('  - Role:', oldAdmin.role);
      console.log('  - isApproved:', oldAdmin.isApproved);
      console.log('  You may want to update this email to admin@tripe.com or delete it.');
    }

    // List all users with their roles
    console.log('\n📋 All users in database:');
    const allUsers = await User.find({}).select('name email role isApproved status');
    allUsers.forEach(user => {
      console.log(`  - ${user.email} | Role: ${user.role} | Approved: ${user.isApproved} | Status: ${user.status}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

fixAdmin();
