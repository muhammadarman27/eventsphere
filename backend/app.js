require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');

const ApiError = require('./utils/ApiError');
const sanitize = require('./middleware/sanitize');
const { apiLimiter } = require('./middleware/rateLimit');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const isProd = process.env.NODE_ENV === 'production';

const secret = process.env.JWT_SECRET || '';
if (!secret) {
  console.error('JWT_SECRET is not set. Copy backend/.env.example to backend/.env and set a long random value.');
  process.exit(1);
}
if (isProd && (secret.length < 32 || /change_this/i.test(secret))) {
  console.error('JWT_SECRET is too weak for production. Use a random value of at least 32 characters.');
  process.exit(1);
}
if (!isProd && /change_this/i.test(secret)) {
  console.warn('Warning: JWT_SECRET is still the example value. Fine for local use, never for production.');
}

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);
if (!isProd) allowedOrigins.push('http://127.0.0.1:3000');

const app = express();
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: (origin, cb) =>
      !origin || allowedOrigins.includes(origin) ? cb(null, true) : cb(new ApiError(403, 'Origin not allowed')),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '100kb' }));
app.use(sanitize);

// Serverless mode (Vercel): no Socket.io and no background reminders.
// The database connects on demand and is reused between requests.
if (process.env.VERCEL) {
  const connectServerless = require('./config/dbServerless');
  // Harmless stand-in for Socket.io, so code that calls io.to(...).emit(...) does nothing instead of crashing.
  const noopIo = new Proxy(() => {}, {
    get: (target, prop) => (prop === 'then' ? undefined : noopIo),
    apply: () => noopIo,
  });
  app.set('io', noopIo);
  app.use(async (req, res, next) => {
    try {
      await connectServerless();
    } catch (error) {
      console.error(`MongoDB connection failed (${error.message})`);
    }
    next();
  });
}

app.get('/api/health', (req, res) =>
  res.json({
    status: mongoose.connection.readyState === 1 ? 'ok' : 'degraded',
    database: ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState] || 'unknown',
  })
);

app.use('/api', apiLimiter);

app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  res.status(503).json({ message: 'The service is temporarily unavailable. Please try again in a moment.' });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/expos', require('./routes/expoRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/exhibitors', require('./routes/exhibitorRoutes'));
app.use('/api/attendee', require('./routes/attendeeRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/uploads', require('./routes/uploadRoutes'));
app.use('/api/tickets', require('./routes/ticketRoutes'));
app.use('/api/feedback', require('./routes/feedbackRoutes'));
app.use('/api/public', require('./routes/publicRoutes'));

app.get('/', (req, res) => res.json({ message: 'EventSphere API is running' }));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
module.exports.allowedOrigins = allowedOrigins;
module.exports.jwtSecret = secret;