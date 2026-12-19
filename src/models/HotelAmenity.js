const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const HotelAmenity = sequelize.define('HotelAmenity', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  hotel_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  label: { type: DataTypes.STRING, allowNull: false },
  label_ar: { type: DataTypes.STRING, allowNull: true },
  label_en: { type: DataTypes.STRING, allowNull: true },
}, {
  tableName: 'hotel_amenities',
  timestamps: true,
});

module.exports = HotelAmenity;
