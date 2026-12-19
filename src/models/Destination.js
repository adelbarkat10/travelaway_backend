const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Destination = sequelize.define('Destination', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: { type: DataTypes.STRING, allowNull: false },
  name_ar: { type: DataTypes.STRING, allowNull: true },
  name_en: { type: DataTypes.STRING, allowNull: true },
  description_ar: { type: DataTypes.TEXT, allowNull: true },
  description_en: { type: DataTypes.TEXT, allowNull: true },
  image_url: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  tableName: 'destinations',
  timestamps: true, // بيضيف createdAt و updatedAt تلقائي
});

module.exports = Destination;
