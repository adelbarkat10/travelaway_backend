const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ACTIVITY_CATEGORIES = ['رحلات بحرية', 'سفاري', 'غوص وأنشطة مائية', 'ثقافية وترفيهية', 'مغامرات', 'أخرى'];

const Activity = sequelize.define('Activity', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  destination_id: { type: DataTypes.INTEGER, allowNull: false },
  activity_type_id: { type: DataTypes.INTEGER, allowNull: true },
  // name/category are retained only to keep prior local activity rows compatible.
  // New activity code writes title and activity_type_id as the canonical fields.
  name: { type: DataTypes.STRING, allowNull: false },
  category: { type: DataTypes.STRING(80), allowNull: false },
  title: { type: DataTypes.STRING, allowNull: true },
  title_ar: { type: DataTypes.STRING, allowNull: true },
  title_en: { type: DataTypes.STRING, allowNull: true },
  short_description: { type: DataTypes.STRING(300), allowNull: true },
  short_description_ar: { type: DataTypes.STRING(300), allowNull: true },
  short_description_en: { type: DataTypes.STRING(300), allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  description_ar: { type: DataTypes.TEXT, allowNull: true },
  description_en: { type: DataTypes.TEXT, allowNull: true },
  category_ar: { type: DataTypes.STRING(80), allowNull: true },
  category_en: { type: DataTypes.STRING(80), allowNull: true },
  duration_hours: { type: DataTypes.DECIMAL(5, 2), allowNull: true, validate: { min: 0.01 } },
  pickup_point: { type: DataTypes.STRING, allowNull: true },
  pickup_point_ar: { type: DataTypes.STRING, allowNull: true },
  pickup_point_en: { type: DataTypes.STRING, allowNull: true },
  adult_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, validate: { min: 0 } },
  operating_days: { type: DataTypes.JSON, allowNull: false, defaultValue: [0, 1, 2, 3, 4, 5, 6] },
  adult_min_age: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 12, validate: { min: 1, max: 18 } },
  availability_from: { type: DataTypes.DATEONLY, allowNull: true },
  availability_to: { type: DataTypes.DATEONLY, allowNull: true },
  unavailable_dates: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
  included_items: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
  included_items_ar: { type: DataTypes.JSON, allowNull: true },
  included_items_en: { type: DataTypes.JSON, allowNull: true },
  excluded_items: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
  excluded_items_ar: { type: DataTypes.JSON, allowNull: true },
  excluded_items_en: { type: DataTypes.JSON, allowNull: true },
  bring_items: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
  bring_items_ar: { type: DataTypes.JSON, allowNull: true },
  bring_items_en: { type: DataTypes.JSON, allowNull: true },
  important_notes: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
  important_notes_ar: { type: DataTypes.JSON, allowNull: true },
  important_notes_en: { type: DataTypes.JSON, allowNull: true },
  child_policy: { type: DataTypes.JSON, allowNull: false, defaultValue: {} },
  whatsapp_number: { type: DataTypes.STRING, allowNull: true },
  is_visible: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, { tableName: 'activities', timestamps: true });

module.exports = Activity;
module.exports.ACTIVITY_CATEGORIES = ACTIVITY_CATEGORIES;
