const { Sequelize } = require('sequelize');
const pg = require('pg');
require('dotenv').config();

const dbHost = process.env.DB_HOST;
const isSupabaseHost = typeof dbHost === 'string' && /(^|\.)supabase\.(co|com)$|pooler\.supabase\.com$/i.test(dbHost);
const sslSetting = (process.env.DB_SSL || '').trim().toLowerCase();

// Supabase Session Pooler (port 5432) requires TLS in production.
// DB_SSL can explicitly override the automatic Supabase-host detection:
//   DB_SSL=true  -> enable TLS
//   DB_SSL=false -> disable TLS (local development only)
const useSsl = sslSetting === 'true' || (sslSetting !== 'false' && isSupabaseHost);
const sslOptions = useSsl
  ? {
      require: true,
      // Supabase pooler certificates are encrypted in transit. Set
      // DB_SSL_REJECT_UNAUTHORIZED=true when using a trusted CA bundle.
      rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === 'true',
    }
  : undefined;

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: dbHost,
    port: Number(process.env.DB_PORT || 5432),
    dialect: 'postgres',
    dialectModule: pg,
    logging: false,
    dialectOptions: sslOptions ? { ssl: sslOptions, keepAlive: true } : { keepAlive: true },
    pool: {
      max: Number(process.env.DB_POOL_MAX || 5),
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    retry: {
      max: 2,
    },
  }
);

module.exports = sequelize;
