const express = require('express');
const config = require('./config/config');
const { globalLimiter } = require('./middleware/rateLimitMiddleware');
const footballRouter = require('./routes/football');
const cricketRouter = require('./routes/cricket');
const healthRouter = require('./routes/health');
const poller = require('./services/poller');

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json());
app.use(globalLimiter);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/health', healthRouter);
app.use('/api/football', footballRouter);
app.use('/api/cricket', cricketRouter);

// 404 catch-all
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found.' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[UnhandledError]', err);
  res.status(500).json({ success: false, error: 'Internal server error.' });
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = config.server.port;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  poller.start();
});

// Graceful shutdown
process.on('SIGTERM', () => {
  poller.stop();
  process.exit(0);
});

process.on('SIGINT', () => {
  poller.stop();
  process.exit(0);
});

module.exports = app;
