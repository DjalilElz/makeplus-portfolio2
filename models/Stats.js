const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Stats = sequelize.define('Stats', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  international_congress_value: {
    type: DataTypes.INTEGER,
    defaultValue: 11,
    allowNull: false
  },
  international_congress_label_fr: {
    type: DataTypes.STRING(100),
    defaultValue: 'Congrés Internationale',
    allowNull: false
  },
  international_congress_label_en: {
    type: DataTypes.STRING(100),
    defaultValue: 'International Congress',
    allowNull: false
  },
  symposium_value: {
    type: DataTypes.INTEGER,
    defaultValue: 24,
    allowNull: false
  },
  symposium_label_fr: {
    type: DataTypes.STRING(100),
    defaultValue: 'Symposium',
    allowNull: false
  },
  symposium_label_en: {
    type: DataTypes.STRING(100),
    defaultValue: 'Symposium',
    allowNull: false
  },
  satisfied_companies_value: {
    type: DataTypes.INTEGER,
    defaultValue: 28,
    allowNull: false
  },
  satisfied_companies_label_fr: {
    type: DataTypes.STRING(100),
    defaultValue: 'Societé satisfait',
    allowNull: false
  },
  satisfied_companies_label_en: {
    type: DataTypes.STRING(100),
    defaultValue: 'Satisfied Companies',
    allowNull: false
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'admins',
      key: 'id'
    }
  }
}, {
  tableName: 'stats',
  timestamps: false,
  underscored: true,
  updatedAt: 'updated_at',
  createdAt: false
});

module.exports = Stats;
