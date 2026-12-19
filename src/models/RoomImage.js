const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RoomImage = sequelize.define('RoomImage', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  room_type_id: { type: DataTypes.INTEGER, allowNull: false },
  image_url: { type: DataTypes.STRING, allowNull: false },
  display_order: { type: DataTypes.INTEGER, defaultValue: 0 },
}, {
  tableName: 'room_images',
  timestamps: true,
});

module.exports = RoomImage;
