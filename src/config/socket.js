/**
 * Socket.IO server initialisation.
 *
 * Call `initSocket(httpServer)` once from app.js.
 * Retrieve the singleton instance with `getIO()`.
 */
const { Server } = require('socket.io');

let io = null;

/**
 * Attach Socket.IO to the HTTP server.
 * @param {import('http').Server} httpServer
 * @returns {import('socket.io').Server}
 */
function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || '*',
      methods: ['GET', 'POST'],
    },
    pingTimeout: 60_000,
    pingInterval: 25_000,
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    // Client can join a sport room, e.g.  { sport: 'football' }
    socket.on('join_sport', ({ sport }) => {
      if (sport) {
        socket.join(`sport:${sport}`);
        console.log(`[Socket.IO] ${socket.id} joined sport:${sport}`);
      }
    });

    // Client can join a specific match room, e.g.  { matchId: '12345' }
    socket.on('join_match', ({ matchId }) => {
      if (matchId) {
        socket.join(`match:${matchId}`);
        console.log(`[Socket.IO] ${socket.id} joined match:${matchId}`);
      }
    });

    socket.on('leave_sport', ({ sport }) => {
      if (sport) socket.leave(`sport:${sport}`);
    });

    socket.on('leave_match', ({ matchId }) => {
      if (matchId) socket.leave(`match:${matchId}`);
    });

    // Latency measurement — client emits ping_latency, server acks immediately
    socket.on('ping_latency', (_data, callback) => {
      if (typeof callback === 'function') callback();
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  return io;
}

/** @returns {import('socket.io').Server} */
function getIO() {
  if (!io) throw new Error('Socket.IO not initialised — call initSocket(httpServer) first.');
  return io;
}

module.exports = { initSocket, getIO };
