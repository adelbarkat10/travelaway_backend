const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// نظام الإقامة المتاح لكل غرفة (زي ما شفنا في Ejarlog بالظبط)
const BOARD_TYPES = [
  'Soft All Inclusive',
  'Ultra All Inclusive',
  'Hard All Inclusive',
  'Bed And Breakfast',
  'Bed Only',
  'Half Board',
  'Full Board',
];

const RoomPricing = sequelize.define('RoomPricing', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  room_type_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  board_type: {
    // Stored as text so existing pricing records can be preserved when plans change.
    // New values are still restricted by the request validator.
    type: DataTypes.STRING(80),
    allowNull: false,
  },
  price_per_night: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: { min: 0 },
  },
  /**
   * السعر ده بيتطبق بس على الحجوزات اللي تواريخها بالكامل جوه
   * الفترة دي. لو العميل اختار تواريخ برة كل الفترات المتاحة،
   * السعر ده مش هيظهرله كخيار حجز أصلاً.
   */
  valid_from: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  valid_to: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  /**
   * سعر الليلة للطفل اللي عدى السن المجاني بتاع الفندق (Hotel.child_free_age_limit).
   * لو 0 أو فاضي، معناها الأطفال اللي عدوا السن المجاني بيتحسبوا زي الكبار
   * (نادر)، أو ببساطة مفيش تسعير أطفال مفعّل على الفندق ده أصلاً.
   */
  extra_child_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
    validate: { min: 0 },
  },
}, {
  tableName: 'room_pricing',
  timestamps: true,
});

module.exports = RoomPricing;
module.exports.BOARD_TYPES = BOARD_TYPES;
