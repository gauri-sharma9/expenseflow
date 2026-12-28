
const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const transactionRoutes = require('./routes/transactionRoutes');
const authRoutes = require('./routes/authRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const {
  notFound,
  errorHandler
} = require('./middleware/errorMiddleware');

const app = express();
app.set('query parser', 'extended');

// Trust the Cloud Run proxy in production
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Security headers
app.use(helmet());

// Cross-origin configuration
app.use(cors({
  origin: process.env.CLIENT_ORIGIN,
  credentials: true
}));

// Parse incoming JSON
app.use(express.json({ limit: '10kb' }));

// Parse cookies
app.use(cookieParser());

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok'
  });
});

// Authentication routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);

//Route registration
app.use('/api/budgets', budgetRoutes)


app.use('/api/analytics', analyticsRoutes);

// Serve built React frontend from the same origin in production
if (process.env.NODE_ENV === 'production') {
  const clientDistPath = path.join(__dirname, '..', 'client', 'dist');

  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath, { index: false }));

    app.get('/{*splat}', (req, res, next) => {
      if (
        req.path === '/api' ||
        req.path.startsWith('/api/') ||
        req.path.startsWith('/assets/')
      ) {
        return next();
      }

      return res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }
}

// Handle unknown routes
app.use(notFound);

// Centralized error handling — must be last
app.use(errorHandler);


module.exports = app;
