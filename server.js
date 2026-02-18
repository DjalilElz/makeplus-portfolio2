const express = require('express');
const path = require('path');
const cors = require('cors');
const mongoose = require('mongoose');
const multer = require('multer');
require('dotenv').config();

// Import models
const Video = require('./models/Video');
const Partner = require('./models/Partner');
const Stats = require('./models/Stats');
const Contact = require('./models/Contact');
const Admin = require('./models/Admin');

// Import middleware
const { protect, generateToken } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Debug environment variables
console.log('🚀 Server starting...');
console.log('PORT:', PORT);
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('All env vars:', Object.keys(process.env).filter(k => k.includes('MONGO') || k.includes('JWT')));
console.log('MONGODB_URI raw:', JSON.stringify(process.env.MONGODB_URI));
console.log('MONGODB_URI exists:', !!process.env.MONGODB_URI);
console.log('MONGODB_URI length:', process.env.MONGODB_URI?.length);
console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET);

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/makeplus-portfolio';

console.log('Final MONGODB_URI to use:', MONGODB_URI?.substring(0, 30) + '...');

// CORS Configuration
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:4173',
  'https://wemakeplus.com',
  'https://www.wemakeplus.com',
  'http://wemakeplus.com',
  'http://www.wemakeplus.com',
  process.env.FRONTEND_URL,
  process.env.ADMIN_URL
].filter(Boolean);

app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1 || origin.includes('wemakeplus.com')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Middleware
app.use(express.json({ limit: '50mb' })); // Increase limit for base64 images
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Multer setup for image uploads (memory storage for base64 conversion)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Connect to MongoDB with better error handling
console.log('🔌 Attempting to connect to MongoDB...');
console.log('MongoDB URI:', MONGODB_URI ? 'Set (length: ' + MONGODB_URI.length + ')' : 'NOT SET');

mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  family: 4 // Use IPv4, skip trying IPv6
})
.then(() => {
  console.log('✅ MongoDB Connected Successfully');
  console.log('Database:', mongoose.connection.name);
  console.log('Host:', mongoose.connection.host);
})
.catch(err => {
  console.error('❌ MongoDB Connection Error:', err.message);
  console.error('Error name:', err.name);
  console.error('Full error:', err);
});

// Handle MongoDB connection events
mongoose.connection.on('connected', () => {
  console.log('✅ Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️ Mongoose disconnected from MongoDB');
});

// Middleware to ensure MongoDB is connected before processing requests
const ensureMongoConnection = async (req, res, next) => {
  if (mongoose.connection.readyState === 1) {
    // Connected
    return next();
  }
  
  if (mongoose.connection.readyState === 0) {
    // Disconnected - try to reconnect
    console.log('⚠️ MongoDB not connected, attempting to connect...');
    try {
      await mongoose.connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        family: 4
      });
      console.log('✅ MongoDB reconnected successfully');
      return next();
    } catch (error) {
      console.error('❌ Failed to connect to MongoDB:', error.message);
      return res.status(503).json({
        success: false,
        error: 'Database connection unavailable. Please try again.'
      });
    }
  }
  
  // Connecting (readyState 2) or disconnecting (readyState 3)
  console.log('⏳ MongoDB connection in progress, waiting...');
  
  // Wait up to 5 seconds for connection
  const timeout = setTimeout(() => {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        error: 'Database connection timeout'
      });
    }
  }, 5000);
  
  mongoose.connection.once('connected', () => {
    clearTimeout(timeout);
    next();
  });
};

// Apply connection check to all API routes
app.use('/api', ensureMongoConnection);

// ===================================
// PUBLIC API ROUTES (Portfolio Frontend)
// ===================================

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running...',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Get all active videos (sorted by order)
app.get('/api/content/videos', async (req, res) => {
  try {
    const videos = await Video.find({ isActive: true })
      .sort({ order: 1 })
      .select('-__v');
    
    res.json({
      success: true,
      data: videos
    });
  } catch (error) {
    console.error('Error fetching videos:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch videos'
    });
  }
});

// Get all active partners (sorted by order)
app.get('/api/content/partners', async (req, res) => {
  try {
    const partners = await Partner.find({ isActive: true })
      .sort({ order: 1 })
      .select('-__v');
    
    res.json({
      success: true,
      data: partners
    });
  } catch (error) {
    console.error('Error fetching partners:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch partners'
    });
  }
});

// Get statistics
app.get('/api/content/stats', async (req, res) => {
  try {
    let stats = await Stats.findOne();
    
    // Create default stats if none exist
    if (!stats) {
      stats = await Stats.create({
        internationalCongress: 11,
        symposium: 24,
        satisfiedCompanies: 28
      });
    }
    
    // Format response to match documentation
    res.json({
      success: true,
      data: {
        internationalCongress: {
          value: stats.internationalCongress,
          labelFr: 'Congrés Internationale',
          labelEn: 'International Congress'
        },
        symposium: {
          value: stats.symposium,
          labelFr: 'Symposium',
          labelEn: 'Symposium'
        },
        satisfiedCompanies: {
          value: stats.satisfiedCompanies,
          labelFr: 'Societé satisfait',
          labelEn: 'Satisfied Companies'
        }
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch statistics'
    });
  }
});

// Submit contact form
app.post('/api/contact', async (req, res) => {
  try {
    let { name, firstName, lastName, email, phone, company, companyName, subject, message, language } = req.body;
    
    // Handle both 'name' (from doc) and 'firstName/lastName' (from model)
    if (name && !firstName) {
      const nameParts = name.trim().split(' ');
      firstName = nameParts[0];
      lastName = nameParts.slice(1).join(' ') || nameParts[0];
    }
    
    // Handle both 'company' and 'companyName'
    if (company && !companyName) {
      companyName = company;
    }
    
    // Validation
    if (!firstName || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields: name, email, subject, and message'
      });
    }
    
    const contact = await Contact.create({
      firstName,
      lastName: lastName || firstName,
      email,
      phone,
      companyName,
      subject,
      message,
      language: language || 'en',
      status: 'unread'
    });
    
    res.status(201).json({
      success: true,
      message: 'Contact form submitted successfully. We\'ll get back to you soon!'
    });
  } catch (error) {
    console.error('Error submitting contact:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit contact form'
    });
  }
});

// ===================================
// ADMIN API ROUTES (Dashboard)
// ===================================

// Test password endpoint (temporary - remove in production)
app.get('/api/admin/test-password', async (req, res) => {
  try {
    const admin = await Admin.findOne({ email: 'elaziziabdeldjalil@gmail.com' });
    
    if (!admin) {
      return res.json({ error: 'Admin not found' });
    }

    const testPasswords = [
      'Admin123!',
      'admin123',
      'Admin123',
      'makeplus123',
      'password123'
    ];
    
    const results = {};
    for (const testPass of testPasswords) {
      results[testPass] = await admin.comparePassword(testPass);
    }
    
    res.json({
      admin: {
        username: admin.username,
        email: admin.email,
        created: admin.createdAt
      },
      passwordHash: {
        exists: !!admin.password,
        length: admin.password ? admin.password.length : 0,
        prefix: admin.password ? admin.password.substring(0, 10) : 'none',
        fullHash: admin.password
      },
      testResults: results
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reset password endpoint (temporary - remove in production)
app.post('/api/admin/reset-password', async (req, res) => {
  try {
    const admin = await Admin.findOne({ email: 'elaziziabdeldjalil@gmail.com' });
    
    if (!admin) {
      return res.json({ error: 'Admin not found' });
    }

    const bcrypt = require('bcryptjs');
    const newPassword = 'Admin123!';
    
    // Hash the password with bcrypt directly (bypass the pre-save hook)
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update password directly in database
    await Admin.updateOne(
      { email: 'elaziziabdeldjalil@gmail.com' },
      { $set: { password: hashedPassword } }
    );
    
    // Verify it was updated
    const updatedAdmin = await Admin.findOne({ email: 'elaziziabdeldjalil@gmail.com' });
    const testMatch = await bcrypt.compare(newPassword, updatedAdmin.password);
    
    res.json({
      success: true,
      message: 'Password reset to: Admin123!',
      newHashPrefix: updatedAdmin.password.substring(0, 10),
      testMatch: testMatch
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin login
app.post('/api/admin/login', async (req, res) => {
  try {
    console.log('🔐 Login attempt received:', { email: req.body.email, hasPassword: !!req.body.password });
    
    const { username, email, password } = req.body;
    
    if ((!username && !email) || !password) {
      console.log('❌ Missing credentials');
      return res.status(400).json({
        success: false,
        error: 'Please provide email/username and password'
      });
    }
    
    console.log('🔍 Searching for admin:', { username: username || email, email: email || username });
    
    // Find admin by username or email
    const admin = await Admin.findOne({ 
      $or: [
        { username: username || email },
        { email: email || username }
      ]
    });
    
    console.log('👤 Admin found:', admin ? 'Yes' : 'No');
    
    if (!admin) {
      console.log('❌ Admin not found');
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }
    
    console.log('� Password hash exists:', !!admin.password);
    console.log('🔍 Password hash length:', admin.password ? admin.password.length : 0);
    console.log('🔍 Password hash starts with:', admin.password ? admin.password.substring(0, 7) : 'none');
    console.log('�🔑 Comparing password...');
    const isPasswordValid = await admin.comparePassword(password);
    console.log('🔑 Password valid:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('❌ Invalid password');
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }
    
    console.log('✅ Login successful, generating token...');
    
    // Update last login
    admin.lastLogin = new Date();
    await admin.save();
    
    const token = generateToken(admin._id);
    
    console.log('✅ Token generated, sending response');
    
    res.json({
      success: true,
      data: {
        admin: {
          _id: admin._id,
          name: admin.username,
          email: admin.email,
          role: admin.role
        },
        token
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    console.error('Error stack:', error.stack);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    res.status(500).json({
      success: false,
      error: 'Login failed: ' + error.message
    });
  }
});

// Get current admin info
app.get('/api/admin/me', protect, async (req, res) => {
  res.json({
    success: true,
    data: {
      _id: req.admin._id,
      name: req.admin.username,
      email: req.admin.email,
      role: req.admin.role,
      createdAt: req.admin.createdAt
    }
  });
});

// Admin logout (client-side token removal)
app.post('/api/admin/logout', protect, (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

// ===================================
// ADMIN VIDEO ROUTES
// ===================================

// Get all videos (admin)
app.get('/api/admin/videos', protect, async (req, res) => {
  try {
    const videos = await Video.find().sort({ order: 1 });
    res.json({
      success: true,
      data: videos
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch videos'
    });
  }
});

// Get single video
app.get('/api/admin/videos/:id', protect, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }
    
    res.json({
      success: true,
      data: video
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch video'
    });
  }
});

// Create video
app.post('/api/admin/videos', protect, async (req, res) => {
  try {
    const { titleFr, titleEn, descriptionFr, descriptionEn, youtubeUrl, category, tags, order } = req.body;
    
    if (!titleFr || !titleEn || !youtubeUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }
    
    // Extract YouTube video ID from URL
    let youtubeVideoId = '';
    const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = youtubeUrl.match(youtubeRegex);
    
    if (match && match[1]) {
      youtubeVideoId = match[1];
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid YouTube URL'
      });
    }
    
    const video = await Video.create({
      titleFr,
      titleEn,
      descriptionFr,
      descriptionEn,
      youtubeUrl: `https://www.youtube.com/embed/${youtubeVideoId}`,
      youtubeVideoId,
      category,
      tags: tags || [],
      order: order || 0
    });
    
    res.status(201).json({
      success: true,
      data: video
    });
  } catch (error) {
    console.error('Create video error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create video'
    });
  }
});

// Update video
app.put('/api/admin/videos/:id', protect, async (req, res) => {
  try {
    const { titleFr, titleEn, descriptionFr, descriptionEn, youtubeUrl, category, tags, order, isActive } = req.body;
    
    const video = await Video.findById(req.params.id);
    
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }
    
    // Update YouTube video ID if URL changed
    if (youtubeUrl && youtubeUrl !== video.youtubeUrl) {
      const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
      const match = youtubeUrl.match(youtubeRegex);
      
      if (match && match[1]) {
        video.youtubeVideoId = match[1];
        video.youtubeUrl = `https://www.youtube.com/embed/${match[1]}`;
      }
    }
    
    // Update other fields
    if (titleFr) video.titleFr = titleFr;
    if (titleEn) video.titleEn = titleEn;
    if (descriptionFr !== undefined) video.descriptionFr = descriptionFr;
    if (descriptionEn !== undefined) video.descriptionEn = descriptionEn;
    if (category !== undefined) video.category = category;
    if (tags !== undefined) video.tags = tags;
    if (order !== undefined) video.order = order;
    if (isActive !== undefined) video.isActive = isActive;
    
    await video.save();
    
    res.json({
      success: true,
      data: video
    });
  } catch (error) {
    console.error('Update video error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update video'
    });
  }
});

// Delete video
app.delete('/api/admin/videos/:id', protect, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }
    
    await video.deleteOne();
    
    res.json({
      success: true,
      message: 'Video deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete video'
    });
  }
});

// Reorder videos
app.post('/api/admin/videos/reorder', protect, async (req, res) => {
  try {
    const { videos } = req.body;
    
    if (!Array.isArray(videos)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid data format'
      });
    }
    
    // Update order for each video
    await Promise.all(
      videos.map(({ id, order }) => 
        Video.findByIdAndUpdate(id, { order })
      )
    );
    
    res.json({
      success: true,
      message: 'Videos reordered successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to reorder videos'
    });
  }
});

// ===================================
// ADMIN PARTNER ROUTES
// ===================================

// Get all partners (admin)
app.get('/api/admin/partners', protect, async (req, res) => {
  try {
    const partners = await Partner.find().sort({ order: 1 });
    res.json({
      success: true,
      data: partners
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch partners'
    });
  }
});

// Get single partner
app.get('/api/admin/partners/:id', protect, async (req, res) => {
  try {
    const partner = await Partner.findById(req.params.id);
    
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Partner not found'
      });
    }
    
    res.json({
      success: true,
      data: partner
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch partner'
    });
  }
});

// Create partner
app.post('/api/admin/partners', protect, upload.single('logo'), async (req, res) => {
  try {
    const { name, website, order } = req.body;
    let { logo } = req.body;
    
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Partner name is required'
      });
    }
    
    // Handle file upload (convert to base64)
    if (req.file) {
      const base64 = req.file.buffer.toString('base64');
      logo = `data:${req.file.mimetype};base64,${base64}`;
    }
    
    if (!logo) {
      return res.status(400).json({
        success: false,
        message: 'Logo is required'
      });
    }
    
    const partner = await Partner.create({
      name,
      logo,
      logoMimeType: req.file?.mimetype || 'image/png',
      website,
      order: order || 0
    });
    
    res.status(201).json({
      success: true,
      data: partner
    });
  } catch (error) {
    console.error('Create partner error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create partner'
    });
  }
});

// Update partner
app.put('/api/admin/partners/:id', protect, upload.single('logo'), async (req, res) => {
  try {
    const { name, website, order, isActive } = req.body;
    let { logo } = req.body;
    
    const partner = await Partner.findById(req.params.id);
    
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Partner not found'
      });
    }
    
    // Handle file upload (convert to base64)
    if (req.file) {
      const base64 = req.file.buffer.toString('base64');
      logo = `data:${req.file.mimetype};base64,${base64}`;
      partner.logoMimeType = req.file.mimetype;
    }
    
    if (name) partner.name = name;
    if (logo) partner.logo = logo;
    if (website !== undefined) partner.website = website;
    if (order !== undefined) partner.order = order;
    if (isActive !== undefined) partner.isActive = isActive;
    
    await partner.save();
    
    res.json({
      success: true,
      data: partner
    });
  } catch (error) {
    console.error('Update partner error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update partner'
    });
  }
});

// Delete partner
app.delete('/api/admin/partners/:id', protect, async (req, res) => {
  try {
    const partner = await Partner.findById(req.params.id);
    
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Partner not found'
      });
    }
    
    await partner.deleteOne();
    
    res.json({
      success: true,
      message: 'Partner deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete partner'
    });
  }
});

// Reorder partners
app.post('/api/admin/partners/reorder', protect, async (req, res) => {
  try {
    const { partners } = req.body;
    
    if (!Array.isArray(partners)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid data format'
      });
    }
    
    await Promise.all(
      partners.map(({ id, order }) => 
        Partner.findByIdAndUpdate(id, { order })
      )
    );
    
    res.json({
      success: true,
      message: 'Partners reordered successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to reorder partners'
    });
  }
});

// ===================================
// ADMIN STATS ROUTES
// ===================================

// Get stats (admin)
app.get('/api/admin/stats', protect, async (req, res) => {
  try {
    let stats = await Stats.findOne();
    
    if (!stats) {
      stats = await Stats.create({
        internationalCongress: 11,
        symposium: 24,
        satisfiedCompanies: 28
      });
    }
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stats'
    });
  }
});

// Update stats
app.put('/api/admin/stats', protect, async (req, res) => {
  try {
    const { internationalCongress, symposium, satisfiedCompanies } = req.body;
    
    let stats = await Stats.findOne();
    
    if (!stats) {
      stats = await Stats.create({
        internationalCongress: internationalCongress || 11,
        symposium: symposium || 24,
        satisfiedCompanies: satisfiedCompanies || 28
      });
    } else {
      if (internationalCongress !== undefined) stats.internationalCongress = internationalCongress;
      if (symposium !== undefined) stats.symposium = symposium;
      if (satisfiedCompanies !== undefined) stats.satisfiedCompanies = satisfiedCompanies;
      await stats.save();
    }
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update stats'
    });
  }
});

// ===================================
// ADMIN CONTACT ROUTES
// ===================================

// Get all contacts
app.get('/api/admin/contacts', protect, async (req, res) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    
    const query = {};
    if (status) query.status = status;
    
    // Add search functionality
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } }
      ];
    }
    
    const skip = (page - 1) * limit;
    const maxLimit = Math.min(parseInt(limit), 100); // Max 100 items per page
    
    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(maxLimit)
      .select('-__v');
    
    const total = await Contact.countDocuments(query);
    
    // Format response with 'submittedAt' instead of 'createdAt' for frontend
    const formattedContacts = contacts.map(contact => ({
      _id: contact._id,
      name: `${contact.firstName} ${contact.lastName}`,
      email: contact.email,
      phone: contact.phone,
      company: contact.companyName,
      subject: contact.subject,
      message: contact.message,
      language: contact.language,
      status: contact.status,
      submittedAt: contact.createdAt
    }));
    
    res.json({
      success: true,
      data: formattedContacts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / maxLimit),
        totalItems: total,
        itemsPerPage: maxLimit
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch contacts'
    });
  }
});

// Get single contact
app.get('/api/admin/contacts/:id', protect, async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    
    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contact not found'
      });
    }
    
    // Automatically mark as 'read' when retrieved
    if (contact.status === 'unread') {
      contact.status = 'read';
      await contact.save();
    }
    
    res.json({
      success: true,
      data: contact
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch contact'
    });
  }
});

// Update contact status
app.patch('/api/admin/contacts/:id/status', protect, async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    const contact = await Contact.findById(req.params.id);
    
    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contact not found'
      });
    }
    
    // Validate status value
    if (status && !['unread', 'read', 'responded'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status value. Must be: unread, read, or responded'
      });
    }
    
    if (status) contact.status = status;
    if (notes !== undefined) contact.notes = notes;
    
    await contact.save();
    
    res.json({
      success: true,
      data: contact
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update contact'
    });
  }
});

// Delete contact
app.delete('/api/admin/contacts/:id', protect, async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }
    
    await contact.deleteOne();
    
    res.json({
      success: true,
      message: 'Contact deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete contact'
    });
  }
});

// Get contact stats
app.get('/api/admin/contacts/stats/summary', protect, async (req, res) => {
  try {
    const total = await Contact.countDocuments();
    const unread = await Contact.countDocuments({ status: 'unread' });
    const read = await Contact.countDocuments({ status: 'read' });
    const responded = await Contact.countDocuments({ status: 'responded' });
    
    // Calculate time-based stats
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const todayCount = await Contact.countDocuments({ createdAt: { $gte: today } });
    const thisWeek = await Contact.countDocuments({ createdAt: { $gte: weekAgo } });
    const thisMonth = await Contact.countDocuments({ createdAt: { $gte: monthStart } });
    
    res.json({
      success: true,
      data: {
        total,
        unread,
        read,
        responded,
        today: todayCount,
        thisWeek,
        thisMonth
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contact stats'
    });
  }
});

// ===================================
// SERVE STATIC FILES & FALLBACK
// ===================================

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// Handle all other routes by serving index.html (for client-side routing)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`✅ Makeplus Portfolio Server running on http://localhost:${PORT}`);
    console.log(`📁 Serving files from: ${path.join(__dirname, 'public')}`);
    console.log(`🔌 API Base: http://localhost:${PORT}/api`);
});

// Error handling
process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err);
});

process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Rejection:', err);
});
