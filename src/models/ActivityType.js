const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('ActivityType', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  name_ar: { type: DataTypes.STRING(100), allowNull: true },
  name_en: { type: DataTypes.STRING(100), allowNull: true },
}, { tableName: 'activity_types', timestamps: true });
