const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Settings = sequelize.define('Settings', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    defaultValue: 1,
  },
  allow_full_payment: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  allow_deposit_percent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  deposit_percent_value: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  allow_deposit_fixed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  deposit_fixed_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  child_pricing_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  cancellation_policies: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  currency: {
    type: DataTypes.STRING,
    defaultValue: 'EGP',
  },
  whatsapp_number: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  show_whatsapp_button: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  show_call_button: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  activity_item_presets: {
    type: DataTypes.JSON,
    defaultValue: { included: [], excluded: [], bring: [] },
  },
}, {
  tableName: 'settings',
  timestamps: true,
});

module.exports = Settings;
