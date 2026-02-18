const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Video = sequelize.define('Video', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title_fr: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  title_en: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description_fr: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  description_en: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  youtube_url: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  youtube_video_id: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  tags: {
    type: DataTypes.JSON,
    defaultValue: [],
    allowNull: false
  },
  display_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    allowNull: false
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'admins',
      key: 'id'
    }
  }
}, {
  tableName: 'videos',
  timestamps: true,
  underscored: true,
  indexes: [
    { fields: ['display_order'] },
    { fields: ['is_active'] },
    { fields: ['created_at'] }
  ]
});

// Virtual for thumbnail URL
Video.prototype.getThumbnail = function() {
  return `https://img.youtube.com/vi/${this.youtube_video_id}/maxresdefault.jpg`;
};
videoSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Video', videoSchema);
