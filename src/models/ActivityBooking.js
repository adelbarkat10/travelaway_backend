const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ACTIVITY_BOOKING_STATUSES = ['استفسار', 'حجز مبدئي', 'مؤكد', 'ملغي'];
const ActivityBooking = sequelize.define('ActivityBooking', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  activity_id: { type: DataTypes.INTEGER, allowNull: false },
  activity_date: { type: DataTypes.DATEONLY, allowNull: false },
  adults: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  children: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  customer_name: { type: DataTypes.STRING, allowNull: true },
  customer_phone: { type: DataTypes.STRING, allowNull: true },
  special_requests: { type: DataTypes.TEXT, allowNull: true },
  total_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  price_snapshot: { type: DataTypes.JSON, allowNull: false, defaultValue: {} },
  status: { type: DataTypes.ENUM(...ACTIVITY_BOOKING_STATUSES), allowNull: false, defaultValue: 'استفسار' },
}, { tableName: 'activity_bookings', timestamps: true });
module.exports = ActivityBooking;
module.exports.ACTIVITY_BOOKING_STATUSES = ACTIVITY_BOOKING_STATUSES;
