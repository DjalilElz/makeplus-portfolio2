const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  firstName: { 
    type: String, 
    required: true 
  },
  lastName: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true 
  },
  phone: String,
  companyName: String,
  subject: { 
    type: String, 
    required: true 
  },
  message: { 
    type: String, 
    required: true 
  },
  language: { 
    type: String, 
    default: 'fr' 
  },
  status: { 
    type: String, 
    enum: ['unread', 'read', 'responded'],
    default: 'unread' 
  },
  notes: String
}, { 
  timestamps: true 
});

// Create indexes for faster queries
contactSchema.index({ status: 1, createdAt: -1 });
contactSchema.index({ email: 1 });

module.exports = mongoose.model('Contact', contactSchema);
