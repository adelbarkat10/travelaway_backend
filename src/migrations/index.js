'use strict';

const fs = require('fs');
const path = require('path');
const { DataTypes, QueryTypes } = require('sequelize');

async function runMigrations(sequelize) {
  const queryInterface = sequelize.getQueryInterface();
  await queryInterface.createTable('schema_migrations', {
    name: { type: DataTypes.STRING(190), primaryKey: true, allowNull: false },
    executed_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  }).catch(async (error) => {
    if (error.original?.code !== '42P07' && error.parent?.code !== '42P07') throw error;
  });

  const rows = await sequelize.query('SELECT name FROM schema_migrations', { type: QueryTypes.SELECT });
  const completed = new Set(rows.map((row) => row.name));
  const files = fs.readdirSync(__dirname)
    .filter((file) => /^\d+.*\.js$/.test(file) && file !== 'index.js')
    .sort();

  for (const file of files) {
    const migration = require(path.join(__dirname, file));
    if (completed.has(migration.name)) continue;

    await sequelize.transaction(async (transaction) => {
      await migration.up(queryInterface, transaction);
      await sequelize.query(
        'INSERT INTO schema_migrations (name, executed_at) VALUES (:name, NOW()) ON CONFLICT (name) DO NOTHING',
        { replacements: { name: migration.name }, transaction },
      );
    });
    console.log(`✅ Migration applied: ${migration.name}`);
  }
}

module.exports = runMigrations;
