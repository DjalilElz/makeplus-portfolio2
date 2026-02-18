const mongoose = require('mongoose');

const partnerSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  logo: { 
    type: String, 
    required: true  // Base64 encoded image or URL
  },
  logoMimeType: { 
    type: String, 
    default: 'image/png' 
  },
  website: String,
  order: { 
    type: Number, 
    default: 0 
  },
  isActive: { 
    type: Boolean, 
    default: true 
  }
}, { 
  timestamps: true 
});

// Create index for faster queries
partnerSchema.index({ order: 1, isActive: 1 });

module.exports = mongoose.model('Partner', partnerSchema);
