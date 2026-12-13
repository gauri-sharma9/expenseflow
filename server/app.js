const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '10kb' })); // parse JSON bodies; reject huge ones
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, status: 'ok' });
});

// Unknown routes. Phase 2 replaces this with the shared error middleware.
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

module.exports = app;