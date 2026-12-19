const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const HotelImage = sequelize.define('HotelImage', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  hotel_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  image_url: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  display_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0, // أول صورة (order=0) = صورة الغلاف
  },
}, {
  tableName: 'hotel_images',
  timestamps: true,
});

module.exports = HotelImage;
