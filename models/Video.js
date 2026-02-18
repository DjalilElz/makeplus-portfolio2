const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  titleFr: { 
    type: String, 
    required: true 
  },
  titleEn: { 
    type: String, 
    required: true 
  },
  descriptionFr: String,
  descriptionEn: String,
  youtubeUrl: { 
    type: String, 
    required: true 
  },
  youtubeVideoId: {
    type: String,
    required: true
  },
  category: String,
  tags: [String],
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
videoSchema.index({ order: 1, isActive: 1 });

// Virtual for thumbnail URL
videoSchema.virtual('thumbnail').get(function() {
  return `https://img.youtube.com/vi/${this.youtubeVideoId}/maxresdefault.jpg`;
});

// Virtual for duration (placeholder - can be enhanced with YouTube API)
videoSchema.virtual('duration').get(function() {
  return '';
});

// Ensure virtuals are included in JSON
videoSchema.set('toJSON', { virtuals: true });
videoSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Video', videoSchema);
