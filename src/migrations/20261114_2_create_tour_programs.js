'use strict';
const { DataTypes } = require('sequelize');
module.exports = {
  name: '20261114_2_create_tour_programs',
  async up(queryInterface, transaction) {
    const existingTables = await queryInterface.showAllTables({ transaction });
    const tableNames = new Set(existingTables.map((table) => typeof table === 'string' ? table : table.tableName));
    if (!tableNames.has('tour_programs')) await queryInterface.createTable('tour_programs', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      slug: { type: DataTypes.STRING(180), allowNull: false, unique: true },
      title: { type: DataTypes.STRING(180), allowNull: false },
      title_ar: { type: DataTypes.STRING(180), allowNull: true },
      title_en: { type: DataTypes.STRING(180), allowNull: true },
      category: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'international' },
      destination: { type: DataTypes.STRING(160), allowNull: true },
      destination_ar: { type: DataTypes.STRING(160), allowNull: true },
      destination_en: { type: DataTypes.STRING(160), allowNull: true },
      duration_days: { type: DataTypes.INTEGER, allowNull: true },
      duration_nights: { type: DataTypes.INTEGER, allowNull: true },
      departure_date: { type: DataTypes.DATEONLY, allowNull: true },
      summary: { type: DataTypes.STRING(500), allowNull: true },
      summary_ar: { type: DataTypes.STRING(500), allowNull: true },
      summary_en: { type: DataTypes.STRING(500), allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      description_ar: { type: DataTypes.TEXT, allowNull: true },
      description_en: { type: DataTypes.TEXT, allowNull: true },
      cover_image: { type: DataTypes.TEXT, allowNull: true },
      gallery: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      itinerary: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      included_items: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      excluded_items: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      price_from: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
      currency: { type: DataTypes.STRING(8), allowNull: false, defaultValue: 'EGP' },
      is_featured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      is_visible: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    }, { transaction });
    const indexes = await queryInterface.showIndex('tour_programs', { transaction });
    const indexNames = new Set(indexes.map((item) => item.name));
    if (!indexNames.has('tour_programs_category_is_visible')) await queryInterface.addIndex('tour_programs', ['category', 'is_visible'], { name: 'tour_programs_category_is_visible', transaction });
    if (!indexNames.has('tour_programs_is_featured')) await queryInterface.addIndex('tour_programs', ['is_featured'], { name: 'tour_programs_is_featured', transaction });
  },
};
