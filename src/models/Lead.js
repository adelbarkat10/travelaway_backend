const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Lead = sequelize.define('Lead', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  service_type: { type: DataTypes.STRING(20), allowNull: false },
  customer_name: { type: DataTypes.STRING(140), allowNull: false },
  phone: { type: DataTypes.STRING(30), allowNull: false },
  email: { type: DataTypes.STRING(190), allowNull: true },
  from_location: { type: DataTypes.STRING(160), allowNull: false },
  to_location: { type: DataTypes.STRING(160), allowNull: false },
  travel_date: { type: DataTypes.DATEONLY, allowNull: false },
  return_date: { type: DataTypes.DATEONLY, allowNull: true },
  trip_type: { type: DataTypes.STRING(20), allowNull: true },
  adults: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  children: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  infants: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  details: { type: DataTypes.TEXT, allowNull: true },
  source: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'website' },
  status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'new' },
  assigned_to: { type: DataTypes.STRING(120), allowNull: true },
  internal_notes: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'leads', timestamps: true, underscored: true });
module.exports = Lead;
