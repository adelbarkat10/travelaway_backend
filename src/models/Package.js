const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Package = sequelize.define('Package', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  hotel_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  name: { type: DataTypes.STRING, allowNull: false },
  name_ar: { type: DataTypes.STRING, allowNull: true },
  name_en: { type: DataTypes.STRING, allowNull: true },
  nights_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  board_type: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  includes: { type: DataTypes.STRING, allowNull: true },
  includes_ar: { type: DataTypes.STRING, allowNull: true },
  includes_en: { type: DataTypes.STRING, allowNull: true },
  is_visible: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  tableName: 'packages',
  timestamps: true,
});

module.exports = Package;
