require('dotenv').config();

const app = require('./src/app');
const { sequelize } = require('./src/models');
const runMigrations = require('./src/migrations');

const PORT = Number(process.env.PORT || 3000);

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.info('Database connection established.');

    await sequelize.sync();
    await runMigrations(sequelize);
    console.info('Database schema is ready.');

    const server = app.listen(PORT, () => {
      console.info(`TravelAway API listening on port ${PORT}.`);
    });

    const shutdown = (signal) => {
      console.info(`${signal} received. Shutting down gracefully.`);
      server.close(async () => {
        await sequelize.close();
        process.exit(0);
      });
    };

    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start TravelAway API:', error);
    process.exit(1);
  }
};

startServer();
