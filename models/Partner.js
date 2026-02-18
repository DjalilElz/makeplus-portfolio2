const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Partner = sequelize.define('Partner', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  logo: {
    type: DataTypes.TEXT('long'),
    allowNull: false
  },
  logo_mime_type: {
    type: DataTypes.STRING(50),
    defaultValue: 'image/png',
    allowNull: false
  },
  website: {
    type: DataTypes.STRING(255),
    allowNull: true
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
  }
}, {
  tableName: 'partners',
  timestamps: true,
  underscored: true,
  indexes: [
    { fields: ['display_order'] },
    { fields: ['is_active'] }
  ]
});

module.exports = Partner;
