'use strict';
const { DataTypes } = require('sequelize');
module.exports = {
  name: '20261114_create_travel_leads',
  async up(queryInterface, transaction) {
    const existingTables = await queryInterface.showAllTables({ transaction });
    const tableNames = new Set(existingTables.map((table) => typeof table === 'string' ? table : table.tableName));
    if (!tableNames.has('leads')) await queryInterface.createTable('leads', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      service_type: { type: DataTypes.STRING(20), allowNull: false },
      customer_name: { type: DataTypes.STRING(140), allowNull: false },
      phone: { type: DataTypes.STRING(30), allowNull: false },
      email: { type: DataTypes.STRING(190), allowNull: true },
      from_location: { type: DataTypes.STRING(160), allowNull: false },
      to_location: { type: DataTypes.STRING(160), allowNull: false },
      travel_date: { type: DataTypes.DATEONLY, allowNull: false },
      adults: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
      children: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      details: { type: DataTypes.TEXT, allowNull: true },
      source: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'website' },
      status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'new' },
      assigned_to: { type: DataTypes.STRING(120), allowNull: true },
      internal_notes: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    }, { transaction });
    const indexes = await queryInterface.showIndex('leads', { transaction });
    const indexNames = new Set(indexes.map((index) => index.name));
    if (!indexNames.has('leads_service_type_status')) {
      await queryInterface.addIndex('leads', ['service_type', 'status'], { name: 'leads_service_type_status', transaction });
    }
    if (!indexNames.has('leads_created_at')) {
      await queryInterface.addIndex('leads', ['created_at'], { name: 'leads_created_at', transaction });
    }
  },
};
