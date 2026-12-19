const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('ActivityChildPriceRule', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  activity_id: { type: DataTypes.INTEGER, allowNull: false },
  age_from: { type: DataTypes.DECIMAL(4, 2), allowNull: false, validate: { min: 0, max: 17.99 } },
  age_to: { type: DataTypes.DECIMAL(4, 2), allowNull: false, validate: { min: 0, max: 17.99 } },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, validate: { min: 0 } },
}, { tableName: 'activity_child_price_rules', timestamps: true });
