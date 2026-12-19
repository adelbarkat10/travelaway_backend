require('dotenv').config();
const { sequelize } = require('../src/models');
const runMigrations = require('../src/migrations');

(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established');
    // sync() creates missing tables only; it does not alter existing production tables.
    await sequelize.sync();
    await runMigrations(sequelize);
    console.log('✅ Database migrations are up to date');
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
})();
