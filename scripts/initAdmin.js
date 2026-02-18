const mongoose = require('mongoose');
const Admin = require('../models/Admin');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/makeplus-portfolio';

async function initAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('✅ Connected to MongoDB');
    
    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ username: 'admin' });
    
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists');
      console.log('Username: admin');
      console.log('Update password manually if needed');
      process.exit(0);
    }
    
    // Create default admin user
    const admin = await Admin.create({
      username: 'admin',
      password: 'admin123',  // Change this password immediately after first login
      email: 'admin@makeplus.ma',
      role: 'admin'
    });
    
    console.log('✅ Admin user created successfully!');
    console.log('═══════════════════════════════════════');
    console.log('📧 Email:', admin.email);
    console.log('👤 Username:', 'admin');
    console.log('🔑 Password:', 'admin123');
    console.log('═══════════════════════════════════════');
    console.log('⚠️  IMPORTANT: Change this password immediately after first login!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error);
    process.exit(1);
  }
}

initAdmin();
