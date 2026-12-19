const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PRICING_MODES = ['per_person', 'per_group'];
module.exports = sequelize.define('ActivityPricing', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  activity_id: { type: DataTypes.INTEGER, allowNull: false },
  pricing_mode: { type: DataTypes.ENUM(...PRICING_MODES), allowNull: false, defaultValue: 'per_person' },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, validate: { min: 0 } },
  child_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, validate: { min: 0 } },
  valid_from: { type: DataTypes.DATEONLY, allowNull: false },
  valid_to: { type: DataTypes.DATEONLY, allowNull: false },
}, { tableName: 'activity_pricing', timestamps: true });
module.exports.PRICING_MODES = PRICING_MODES;
