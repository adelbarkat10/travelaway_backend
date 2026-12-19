const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('ActivityPricePeriod', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  activity_id: { type: DataTypes.INTEGER, allowNull: false },
  valid_from: { type: DataTypes.DATEONLY, allowNull: false },
  valid_to: { type: DataTypes.DATEONLY, allowNull: false },
  adult_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, validate: { min: 0 } },
}, { tableName: 'activity_price_periods', timestamps: true });
