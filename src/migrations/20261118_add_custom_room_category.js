'use strict';
module.exports = {
  name: '20261118_add_custom_room_category',
  async up(queryInterface, transaction) {
    // PostgreSQL enum extension is additive: existing categories and rows remain unchanged.
    await queryInterface.sequelize.query("ALTER TYPE \"enum_room_types_room_category\" ADD VALUE IF NOT EXISTS 'custom'", { transaction });
  },
};
