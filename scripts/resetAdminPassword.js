#!/usr/bin/env node
/**
 * Reset Admin Password Script
 * Updates the password for an existing admin user
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

async function resetPassword() {
  try {
    console.log('🔄 Resetting Admin Password\n');

    const MONGODB_URI = process.env.MONGODB_URI;
    
    if (!MONGODB_URI) {
      console.log('❌ Error: MONGODB_URI not found in environment');
      process.exit(1);
    }

    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    console.log('✅ Connected to MongoDB\n');

    // Import Admin model
    const Admin = require('../models/Admin');

    // Find admin by email
    const admin = await Admin.findOne({ email: 'elaziziabdeldjalil@gmail.com' });
    
    if (!admin) {
      console.log('❌ Admin not found with email: elaziziabdeldjalil@gmail.com');
      process.exit(1);
    }

    console.log(`👤 Found admin: ${admin.username} (${admin.email})`);
    
    // Hash new password
    const newPassword = 'Admin123!';
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update password directly (bypass pre-save hook)
    admin.password = hashedPassword;
    await admin.save({ validateBeforeSave: false });
    
    console.log('\n✅ Password reset successfully!');
    console.log('📧 Email: elaziziabdeldjalil@gmail.com');
    console.log('🔑 Password: Admin123!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

resetPassword();
