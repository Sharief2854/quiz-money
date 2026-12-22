const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { isProduction, getSessionCookieOptions } = require('./config/sessionConfig');
const authRoutes = require('./routes/authRoutes');
const seedDefaultUsers = require('./utils/seedUsers');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI ||
  (!isProduction ? 'mongodb://127.0.0.1:27017/competition_portal' : '');

if (!MONGO_URI) {
  console.error(
    '❌ Missing MONGO_URI environment variable in production. Please configure your MongoDB Atlas connection string.'
  );
  process.exit(1);
}

if (isProduction && !process.env.SESSION_SECRET) {
  console.warn(
    '⚠️ SESSION_SECRET is not set in environment variables. Set a strong random SESSION_SECRET in Render.'
  );
}

// Build allowed CORS origins from CLIENT_URL / CORS_ORIGINS / FRONTEND_URL
const buildAllowedOrigins = () => {
  const origins = new Set(['http://localhost:5173', 'http://127.0.0.1:5173']);
  const rawOrigins = [
    process.env.CLIENT_URL,
    process.env.CORS_ORIGINS,
    process.env.FRONTEND_URL,
  ]
    .filter(Boolean)
    .join(',');

  rawOrigins.split(',').forEach((entry) => {
    const normalized = entry.trim().replace(/\/+$/, '');
    if (normalized) {
      origins.add(normalized);
    }
  });

  return origins;
};

const allowedOrigins = buildAllowedOrigins();
const allowVercelPreviews = process.env.ALLOW_VERCEL_PREVIEWS === 'true';

if (isProduction && !process.env.CLIENT_URL && !process.env.CORS_ORIGINS) {
  console.warn(
    '⚠️ CLIENT_URL is not configured in production. Set CLIENT_URL to your Vercel frontend URL (e.g. https://your-app.vercel.app).'
  );
}

// Connect to Database
connectDB().then(() => {
  if (process.env.SEED_DEFAULT_USERS !== 'false') {
    seedDefaultUsers();
  }
});

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.trim().replace(/\/+$/, '');
      if (allowedOrigins.has(normalizedOrigin)) {
        return callback(null, true);
      }

      if (allowVercelPreviews && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalizedOrigin)) {
        return callback(null, true);
      }

      console.warn(`⚠️ Blocked CORS request from unauthorized origin: ${origin}`);
      return callback(null, false);
    },
    credentials: true, // Allow cookies over CORS
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Trust Render / reverse proxy for Secure cookies
if (isProduction) {
  app.set('trust proxy', 1);
}

// Session configuration with MongoDB store
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'competition_portal_secret_session_key',
    resave: false,
    saveUninitialized: false,
    proxy: isProduction,
    store: MongoStore.create({
      mongoUrl: MONGO_URI,
      collectionName: 'sessions',
      ttl: 7 * 24 * 60 * 60, // 7 days
      autoRemove: 'native',
    }),
    cookie: getSessionCookieOptions(),
  })
);

// Routes
const superAdminRoutes = require('./routes/superAdminRoutes');
const customerRoutes = require('./routes/customerRoutes');
const contestRoutes = require('./routes/contestRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/super-admin', superAdminRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/contests', contestRoutes);
app.use('/api/payments', paymentRoutes);

// Root status route for Render service verification
app.get('/', (req, res) => {
  res.json({
    success: true,
    service: 'SkillArena Competition Portal API',
    status: 'running',
    health: '/api/health',
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    dbConnected: mongoose.connection.readyState === 1,
    environment: isProduction ? 'production' : 'development',
    sessionActive: !!(req.session && req.session.user),
    user: req.session ? req.session.user : null,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Competition Portal Server running on http://localhost:${PORT}`);
});
