const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BOOKING_STATUSES = ['استفسار', 'حجز مبدئي', 'مؤكد', 'ملغي'];

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  hotel_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  room_type_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  customer_name: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  customer_city: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  check_in: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  check_out: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  adults: {
    type: DataTypes.INTEGER,
    defaultValue: 2,
  },
  children: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  total_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM(...BOOKING_STATUSES),
    defaultValue: 'استفسار',
  },
}, {
  tableName: 'bookings',
  timestamps: true,
});

module.exports = Booking;
module.exports.BOOKING_STATUSES = BOOKING_STATUSES;
