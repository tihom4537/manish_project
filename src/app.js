const http = require('http');
const path = require('path');
const fs = require('fs');
const express = require('express');
const config = require('./config/config');
const { globalLimiter } = require('./middleware/rateLimitMiddleware');
const errorHandler = require('./middleware/errorHandler');
const footballRouter = require('./routes/football');
const cricketRouter = require('./routes/cricket');
const healthRouter = require('./routes/health');
const webhooksRouter = require('./routes/webhooks');
const metricsRouter = require('./routes/metrics');
const poller = require('./services/poller');
const scoreService = require('./services/scoreService');
const webhookProcessor = require('./services/webhookProcessor');
const { initSocket, getIO } = require('./config/socket');

const app = express();
const server = http.createServer(app);

// ─── Socket.IO ────────────────────────────────────────────────────────────────
initSocket(server);

// Wire Socket.IO into services that need to broadcast
scoreService.setIOGetter(getIO);
webhookProcessor.setIOGetter(getIO);

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json());
app.use(globalLimiter);

// Serve static frontend (client/build) when available
const clientBuildPath = path.join(__dirname, '..', 'client', 'build');
if (fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath));
}

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/health', healthRouter);
app.use('/api/football', footballRouter);
app.use('/api/cricket', cricketRouter);
app.use('/webhooks', webhooksRouter);
app.use('/metrics', metricsRouter);

// Serve React app for any unmatched GET (SPA fallback)
if (fs.existsSync(clientBuildPath)) {
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
}

// 404 catch-all
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found.' });
});

// Global error handler
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = config.server.port;

server.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  console.log('Socket.IO ready for real-time score broadcasting');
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
