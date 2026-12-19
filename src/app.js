const express = require('express');
const cors = require('cors');
const path = require('path');

const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const ApiError = require('./utils/ApiError');
const { sequelize } = require('./models');

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (process.env.NODE_ENV === 'production') res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  next();
});

// Lightweight health endpoints for hosting load balancers and deployment checks.
app.get('/health', (req, res) => res.status(200).json({ status: 'ok', service: 'travelaway-api', timestamp: new Date().toISOString() }));
app.get('/ready', async (req, res) => {
  try {
    await sequelize.authenticate();
    return res.status(200).json({ status: 'ready', database: 'connected' });
  } catch (error) {
    return res.status(503).json({ status: 'not_ready', database: 'unavailable' });
  }
});

const defaultAllowedOrigins = [
  'https://travelawayeg.com',
  'https://www.travelawayeg.com',
  'https://admin.travelawayeg.com',
  'https://travelaway.com',
  'https://www.travelaway.com',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3001',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:5501',
  'http://127.0.0.1:5501',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];
const configuredOrigins = (process.env.CORS_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean);
const allowedOrigins = new Set(configuredOrigins.length ? configuredOrigins : defaultAllowedOrigins);
app.use(cors({
  origin(origin, callback) {
    // Requests without an Origin header are allowed for server-to-server clients.
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    try {
      const parsed = new URL(origin);
      const trustedDomain = ['travelawayeg.com', 'travelaway.com'].some((domain) => parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`));
      if (parsed.protocol === 'https:' && trustedDomain) return callback(null, true);
      const isPrivateLanHost = /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)\d{1,3}\.\d{1,3}$/.test(parsed.hostname);
      if (process.env.NODE_ENV !== 'production' && parsed.protocol === 'http:' && isPrivateLanHost && ['5500', '5501'].includes(parsed.port)) return callback(null, true);
    } catch (_) {
      // Invalid Origin values are rejected below.
    }
    return callback(new ApiError(403, 'Origin is not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400,
}));
app.use(express.json({ limit: '1mb' }));

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use('/api/v1', routes);

app.use((req, res, next) => {
  next(new ApiError(404, 'المسار غير موجود'));
});

app.use(errorHandler);

module.exports = app;
