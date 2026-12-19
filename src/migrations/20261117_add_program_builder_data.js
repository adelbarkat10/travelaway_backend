'use strict';
const { DataTypes } = require('sequelize');

module.exports = {
  name: '20261117_add_program_builder_data',
  async up(queryInterface, transaction) {
    const columns = await queryInterface.describeTable('tour_programs', { transaction });
    if (!columns.builder_data) {
      await queryInterface.addColumn('tour_programs', 'builder_data', {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {},
      }, { transaction });
    }
  },
  async down(queryInterface, transaction) {
    const columns = await queryInterface.describeTable('tour_programs', { transaction });
    if (columns.builder_data) {
      await queryInterface.removeColumn('tour_programs', 'builder_data', { transaction });
    }
  },
};
