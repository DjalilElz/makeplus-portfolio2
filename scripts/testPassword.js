#!/usr/bin/env node
/**
 * Test Admin Password
 * Tests if the password matches the stored hash
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

async function testPassword() {
  try {
    console.log('🔐 Testing Admin Password\n');

    const MONGODB_URI = process.env.MONGODB_URI;
    
    if (!MONGODB_URI) {
      console.log('❌ Error: MONGODB_URI not found in .env.local');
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

    console.log('👤 Admin Found:');
    console.log('   Username:', admin.username);
    console.log('   Email:', admin.email);
    console.log('   Role:', admin.role);
    console.log('   Created:', admin.createdAt);
    console.log('\n🔍 Password Hash Details:');
    console.log('   Hash exists:', !!admin.password);
    console.log('   Hash length:', admin.password ? admin.password.length : 0);
    console.log('   Hash starts with:', admin.password ? admin.password.substring(0, 10) : 'none');
    console.log('   Full hash:', admin.password);
    
    console.log('\n🔑 Testing Passwords:\n');
    
    // Test multiple passwords
    const testPasswords = [
      'Admin123!',
      'admin123',
      'Admin123',
      'makeplus123',
      'password123'
    ];
    
    for (const testPass of testPasswords) {
      const isValid = await admin.comparePassword(testPass);
      console.log(`   "${testPass}": ${isValid ? '✅ MATCH!' : '❌ No match'}`);
    }
    
    console.log('\n💡 Generating new hash for "Admin123!":');
    const newHash = await bcrypt.hash('Admin123!', 12);
    console.log('   New hash:', newHash);
    
    console.log('\n🔄 Testing new hash:');
    const testNewHash = await bcrypt.compare('Admin123!', newHash);
    console.log('   Comparison result:', testNewHash ? '✅ Works' : '❌ Failed');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testPassword();
