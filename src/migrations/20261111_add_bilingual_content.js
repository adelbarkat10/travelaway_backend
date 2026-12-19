'use strict';

const { DataTypes } = require('sequelize');

// Add nullable columns only. Existing legacy columns and rows remain untouched.
const columnsByTable = {
  destinations: {
    name_ar: { type: DataTypes.STRING, allowNull: true },
    name_en: { type: DataTypes.STRING, allowNull: true },
    description_ar: { type: DataTypes.TEXT, allowNull: true },
    description_en: { type: DataTypes.TEXT, allowNull: true },
  },
  hotels: {
    name_ar: { type: DataTypes.STRING, allowNull: true },
    name_en: { type: DataTypes.STRING, allowNull: true },
    description_ar: { type: DataTypes.TEXT, allowNull: true },
    description_en: { type: DataTypes.TEXT, allowNull: true },
    address_ar: { type: DataTypes.STRING, allowNull: true },
    address_en: { type: DataTypes.STRING, allowNull: true },
  },
  activities: {
    title_ar: { type: DataTypes.STRING, allowNull: true },
    title_en: { type: DataTypes.STRING, allowNull: true },
    short_description_ar: { type: DataTypes.STRING(300), allowNull: true },
    short_description_en: { type: DataTypes.STRING(300), allowNull: true },
    description_ar: { type: DataTypes.TEXT, allowNull: true },
    description_en: { type: DataTypes.TEXT, allowNull: true },
    category_ar: { type: DataTypes.STRING(80), allowNull: true },
    category_en: { type: DataTypes.STRING(80), allowNull: true },
    pickup_point_ar: { type: DataTypes.STRING, allowNull: true },
    pickup_point_en: { type: DataTypes.STRING, allowNull: true },
    included_items_ar: { type: DataTypes.JSON, allowNull: true },
    included_items_en: { type: DataTypes.JSON, allowNull: true },
    excluded_items_ar: { type: DataTypes.JSON, allowNull: true },
    excluded_items_en: { type: DataTypes.JSON, allowNull: true },
    bring_items_ar: { type: DataTypes.JSON, allowNull: true },
    bring_items_en: { type: DataTypes.JSON, allowNull: true },
    important_notes_ar: { type: DataTypes.JSON, allowNull: true },
    important_notes_en: { type: DataTypes.JSON, allowNull: true },
  },
  activity_types: {
    name_ar: { type: DataTypes.STRING(100), allowNull: true },
    name_en: { type: DataTypes.STRING(100), allowNull: true },
  },
  hotel_amenities: {
    label_ar: { type: DataTypes.STRING, allowNull: true },
    label_en: { type: DataTypes.STRING, allowNull: true },
  },
  room_types: {
    name_ar: { type: DataTypes.STRING, allowNull: true },
    name_en: { type: DataTypes.STRING, allowNull: true },
    note_ar: { type: DataTypes.STRING, allowNull: true },
    note_en: { type: DataTypes.STRING, allowNull: true },
    amenities_ar: { type: DataTypes.JSON, allowNull: true },
    amenities_en: { type: DataTypes.JSON, allowNull: true },
  },
  packages: {
    name_ar: { type: DataTypes.STRING, allowNull: true },
    name_en: { type: DataTypes.STRING, allowNull: true },
    includes_ar: { type: DataTypes.STRING, allowNull: true },
    includes_en: { type: DataTypes.STRING, allowNull: true },
  },
};

module.exports = {
  name: '20261111_add_bilingual_content',
  async up(queryInterface, transaction) {
    const tables = await queryInterface.showAllTables({ transaction });
    const tableNames = new Set(tables.map((table) => typeof table === 'string' ? table : table.tableName));

    for (const [tableName, columns] of Object.entries(columnsByTable)) {
      if (!tableNames.has(tableName)) {
        throw new Error(`Cannot apply bilingual-content migration: table "${tableName}" does not exist.`);
      }
      const existing = await queryInterface.describeTable(tableName, { transaction });
      for (const [columnName, definition] of Object.entries(columns)) {
        if (!existing[columnName]) {
          await queryInterface.addColumn(tableName, columnName, definition, { transaction });
          existing[columnName] = definition;
        }
      }
    }

    // Preserve the existing content in the Arabic locale as a safe fallback.
    // This only fills empty localized columns and never overwrites a translation.
    const legacyFallbacks = {
      destinations: { name_ar: 'name' },
      hotels: { name_ar: 'name', description_ar: 'description', address_ar: 'address' },
      activities: {
        title_ar: "COALESCE(NULLIF(title, ''), name)",
        short_description_ar: 'short_description',
        description_ar: 'description',
        category_ar: 'category',
        pickup_point_ar: 'pickup_point',
        included_items_ar: 'included_items',
        excluded_items_ar: 'excluded_items',
        bring_items_ar: 'bring_items',
        important_notes_ar: 'important_notes',
      },
      activity_types: { name_ar: 'name' },
      hotel_amenities: { label_ar: 'label' },
      room_types: { name_ar: 'name', note_ar: 'note', amenities_ar: 'amenities' },
      packages: { name_ar: 'name', includes_ar: 'includes' },
    };

    for (const [tableName, mappings] of Object.entries(legacyFallbacks)) {
      const existing = await queryInterface.describeTable(tableName, { transaction });
      const assignments = [];
      for (const [target, source] of Object.entries(mappings)) {
        if (!existing[target] || (!source.startsWith('COALESCE(') && !existing[source])) continue;
        const sourceExpression = source.startsWith('COALESCE(') ? source : `\"${source}\"`;
        const targetExpression = `\"${target}\"`;
        const isJson = ['included_items_ar', 'excluded_items_ar', 'bring_items_ar', 'important_notes_ar', 'amenities_ar'].includes(target);
        assignments.push(`${targetExpression} = COALESCE(${targetExpression}, ${sourceExpression})`);
        if (!isJson) assignments[assignments.length - 1] = `${targetExpression} = COALESCE(NULLIF(${targetExpression}, ''), ${sourceExpression})`;
      }
      if (assignments.length) {
        await queryInterface.sequelize.query(`UPDATE \"${tableName}\" SET ${assignments.join(', ')}`, { transaction });
      }
    }

    // Translate only known built-in activity categories. Custom values stay untouched
    // and can be translated later by an administrator from the dashboard.
    await queryInterface.sequelize.query(`
      UPDATE \"activity_types\"
      SET \"name_en\" = CASE \"name\"
        WHEN 'رحلات يخت' THEN 'Yacht Trips'
        WHEN 'سفاري' THEN 'Safari'
        WHEN 'غوص وأنشطة مائية' THEN 'Diving & Water Activities'
        WHEN 'رحلات ثقافية' THEN 'Cultural Trips'
        WHEN 'مغامرات' THEN 'Adventure'
        ELSE \"name_en\"
      END
      WHERE \"name_en\" IS NULL OR \"name_en\" = ''
    `, { transaction });
  },
};
