const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RoomType = sequelize.define('RoomType', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  hotel_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  name: { type: DataTypes.STRING, allowNull: false },
  name_ar: { type: DataTypes.STRING, allowNull: true },
  name_en: { type: DataTypes.STRING, allowNull: true },
  max_adults: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 2,
  },
  max_children: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  room_category: {
    type: DataTypes.ENUM('single', 'double', 'triple', 'custom'),
    allowNull: false,
    defaultValue: 'double',
  },
  // One rule per child place in the room: { free_age_limit, surcharge_percentage }.
  child_policies: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  note: { type: DataTypes.STRING, allowNull: true },
  note_ar: { type: DataTypes.STRING, allowNull: true },
  note_en: { type: DataTypes.STRING, allowNull: true },
  amenities: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  amenities_ar: { type: DataTypes.JSON, allowNull: true },
  amenities_en: { type: DataTypes.JSON, allowNull: true },
}, {
  tableName: 'room_types',
  timestamps: true,
});

module.exports = RoomType;
