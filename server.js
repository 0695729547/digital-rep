// const express = require('express');
// const cors = require('cors');
// const helmet = require('helmet');
// const morgan = require('morgan');
// const rateLimit = require('express-rate-limit');
// const path = require('path');
// require('dotenv').config();

// const connectDB = require('./utils/db');
// const errorHandler = require('./middleware/errorHandler');

// // Route imports
// const authRoutes = require('./routes/auth');
// const documentRoutes = require('./routes/documents');
// const userRoutes = require('./routes/users');
// const categoryRoutes = require('./routes/categories');
// const analyticsRoutes = require('./routes/analytics');
// const bookmarkRoutes = require('./routes/bookmarks');
// const notificationRoutes = require('./routes/notifications');
// const adminRoutes = require('./routes/admin');

// // Connect to database
// connectDB();

// const app = express();

// // ======================
// // 🔐 SECURITY MIDDLEWARE
// // ======================
// app.use(helmet());

// // ======================
// // 🚦 RATE LIMITING
// // ======================
// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 200,
//   message: 'Too many requests from this IP, please try again later.'
// });
// app.use('/api/', limiter);

// // ======================
// // 🌍 CORS CONFIG (FIXED)
// // ======================
// const corsOptions = {
//   origin: process.env.CLIENT_URL || 'http://localhost:5173',
//   credentials: true,
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization'],
// };

// app.use(cors(corsOptions));

// // ✅ IMPORTANT: Handle preflight requests
// app.options('*', cors(corsOptions));

// // ======================
// // 📦 BODY PARSER
// // ======================
// app.use(express.json({ limit: '10mb' }));
// app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// // ======================
// // 📊 LOGGING
// // ======================
// if (process.env.NODE_ENV === 'development') {
//   app.use(morgan('dev'));
// }

// // ======================
// // 📁 STATIC FILES
// // ======================
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// // ======================
// // 🚀 API ROUTES
// // ======================
// app.use('/api/auth', authRoutes);
// app.use('/api/documents', documentRoutes);
// app.use('/api/users', userRoutes);
// app.use('/api/categories', categoryRoutes);
// app.use('/api/analytics', analyticsRoutes);
// app.use('/api/bookmarks', bookmarkRoutes);
// app.use('/api/notifications', notificationRoutes);
// app.use('/api/admin', adminRoutes);

// // ======================
// // ❤️ HEALTH CHECK
// // ======================
// app.get('/api/health', (req, res) => {
//   res.json({
//     status: 'OK',
//     message: 'CoICT Repository API is running',
//     timestamp: new Date()
//   });
// });

// // ======================
// // ❌ ERROR HANDLER
// // ======================
// app.use(errorHandler);

// // ======================
// // 🟢 START SERVER
// // ======================
// const PORT = process.env.PORT || 5000;

// const server = app.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
// });

// // ======================
// // ⚠️ UNHANDLED PROMISES
// // ======================
// process.on('unhandledRejection', (err) => {
//   console.error(`Unhandled Rejection: ${err.message}`);
//   server.close(() => process.exit(1));
// });

// module.exports = app;


const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const connectDB = require('./utils/db');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/auth');
const documentRoutes = require('./routes/documents');
const userRoutes = require('./routes/users');
const categoryRoutes = require('./routes/categories');
const analyticsRoutes = require('./routes/analytics');
const bookmarkRoutes = require('./routes/bookmarks');
const notificationRoutes = require('./routes/notifications');
const adminRoutes = require('./routes/admin');

// Connect to database
connectDB();

const app = express();

// ======================
// 🔓 OPEN CORS (ALLOW EVERYTHING)
// ======================
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', '*');
  res.header('Access-Control-Allow-Headers', '*');

  // handle preflight
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }

  next();
});

// ======================
// 🔐 SECURITY (MINIMAL)
// ======================
app.use(helmet());

// ======================
// 📦 BODY PARSER (NO LIMIT)
// ======================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ======================
// 📊 LOGGING
// ======================
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ======================
// 📁 STATIC FILES
// ======================
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ======================
// 🚀 API ROUTES
// ======================
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// ======================
// ❤️ HEALTH CHECK
// ======================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'CoICT Repository API is running',
    timestamp: new Date()
  });
});

// ======================
// ❌ ERROR HANDLER
// ======================
app.use(errorHandler);

// ======================
// 🟢 START SERVER
// ======================
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});

// ======================
// ⚠️ UNHANDLED PROMISES
// ======================
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

module.exports = app;