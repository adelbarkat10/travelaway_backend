const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Hotel = sequelize.define('Hotel', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  destination_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  name: { type: DataTypes.STRING, allowNull: false },
  name_ar: { type: DataTypes.STRING, allowNull: true },
  name_en: { type: DataTypes.STRING, allowNull: true },
  stars: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: { min: 1, max: 5 },
  },
  description: { type: DataTypes.TEXT, allowNull: true },
  description_ar: { type: DataTypes.TEXT, allowNull: true },
  description_en: { type: DataTypes.TEXT, allowNull: true },
  address: { type: DataTypes.STRING, allowNull: true },
  address_ar: { type: DataTypes.STRING, allowNull: true },
  address_en: { type: DataTypes.STRING, allowNull: true },
  latitude: {
    type: DataTypes.DECIMAL(10, 7),
    allowNull: true,
    validate: { min: -90, max: 90 },
  },
  longitude: {
    type: DataTypes.DECIMAL(10, 7),
    allowNull: true,
    validate: { min: -180, max: 180 },
  },
  whatsapp_number: {
    type: DataTypes.STRING,
    allowNull: true, // لو فاضي، هنستخدم الرقم الافتراضي بتاع الشركة
  },
  is_visible: {
    type: DataTypes.BOOLEAN,
    defaultValue: true, // زي "ظاهر في الكتالوج" اللي شفناها في Ejarlog
  },
  /**
   * الأطفال اللي عمرهم أقل من الرقم ده بيبقوا مجانين تلقائياً.
   * لو فاضي (null)، معناها سياسة تسعير الأطفال مش مفعّلة على
   * الفندق ده، وكل الأطفال بيتحسبوا مجانين افتراضياً (سلوك آمن،
   * عشان مانفاجئش صاحب فندق بتسعير مفعّل من غير ما يظبطه بنفسه).
   */
  child_free_age_limit: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: { min: 0, max: 12 },
  },
  child_1_free_age_limit: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: { min: 0, max: 12 },
  },
  child_2_free_age_limit: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: { min: 0, max: 12 },
  },
  child_surcharge_percentage: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 0,
    validate: { min: 0, max: 100 },
  },
}, {
  tableName: 'hotels',
  timestamps: true,
});

module.exports = Hotel;
