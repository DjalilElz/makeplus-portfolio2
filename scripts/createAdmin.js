#!/usr/bin/env node
/**
 * Create Admin User Script
 * Run this script to create the first admin user in your MongoDB database
 * 
 * Usage: node scripts/createAdmin.js
 */

const mongoose = require('mongoose');
const readline = require('readline');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function createAdmin() {
  try {
    console.log('🚀 Makeplus Admin User Creator\n');
    console.log('═══════════════════════════════════════\n');

    // Get MongoDB URI from environment
    const MONGODB_URI = process.env.MONGODB_URI;
    
    if (!MONGODB_URI || MONGODB_URI.includes('localhost')) {
      console.log('❌ Error: MONGODB_URI not found or pointing to localhost');
      console.log('Please set your MongoDB Atlas connection string in .env file');
      console.log('Example: MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/makeplus-portfolio\n');
      process.exit(1);
    }

    console.log('📡 Connecting to MongoDB...');
    console.log(`URI: ${MONGODB_URI.replace(/:[^:@]+@/, ':***@')}\n`);

    // Connect with timeout
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });

    console.log('✅ Connected to MongoDB\n');

    // Define Admin schema inline
    const adminSchema = new mongoose.Schema({
      username: { type: String, required: true, unique: true },
      password: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      role: { type: String, default: 'admin' },
      lastLogin: Date
    }, { timestamps: true });

    adminSchema.pre('save', async function(next) {
      if (!this.isModified('password')) return next();
      this.password = await bcrypt.hash(this.password, 12);
      next();
    });

    const Admin = mongoose.models.Admin || mongoose.model('Admin', adminSchema);

    // Check if admin exists
    const existingAdmin = await Admin.findOne({});
    
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists:\n');
      console.log(`📧 Email: ${existingAdmin.email}`);
      console.log(`👤 Username: ${existingAdmin.username}`);
      console.log(`📅 Created: ${existingAdmin.createdAt}\n`);
      
      const overwrite = await question('Do you want to create another admin? (yes/no): ');
      if (overwrite.toLowerCase() !== 'yes') {
        console.log('\n✅ Keeping existing admin user. Exiting...');
        process.exit(0);
      }
    }

    // Get admin details from user
    console.log('\n📝 Enter new admin details:\n');
    
    const username = await question('Username (e.g., admin): ');
    const email = await question('Email (e.g., admin@makeplus.ma): ');
    const password = await question('Password (min 8 characters): ');

    if (!username || !email || !password) {
      console.log('\n❌ Error: All fields are required');
      process.exit(1);
    }

    if (password.length < 8) {
      console.log('\n❌ Error: Password must be at least 8 characters');
      process.exit(1);
    }

    // Create admin user
    console.log('\n🔄 Creating admin user...');
    
    const admin = await Admin.create({
      username: username.trim(),
      password: password,
      email: email.trim(),
      role: 'admin'
    });

    console.log('\n✅ Admin user created successfully!\n');
    console.log('═══════════════════════════════════════');
    console.log(`📧 Email:    ${admin.email}`);
    console.log(`👤 Username: ${username}`);
    console.log(`🔑 Password: ${password}`);
    console.log(`🆔 ID:       ${admin._id}`);
    console.log('═══════════════════════════════════════\n');
    console.log('⚠️  IMPORTANT: Store these credentials securely!');
    console.log('🌐 Login at: https://wemakeplus.com/admin\n');

    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    
    if (error.code === 11000) {
      console.log('\n⚠️  This username or email already exists');
      console.log('Please use a different username or email');
    }
    
    if (error.name === 'MongoServerSelectionError') {
      console.log('\n⚠️  Cannot connect to MongoDB');
      console.log('Please check:');
      console.log('  1. Your MONGODB_URI is correct');
      console.log('  2. MongoDB Atlas network access allows your IP (0.0.0.0/0)');
      console.log('  3. Your internet connection is working');
    }
    
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Handle Ctrl+C
process.on('SIGINT', async () => {
  console.log('\n\n⚠️  Operation cancelled by user');
  await mongoose.connection.close();
  process.exit(0);
});

createAdmin();
