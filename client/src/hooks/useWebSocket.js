/**
 * useWebSocket — initialises a single Socket.IO connection
 * and exposes connection state + latency metrics.
 *
 * The socket is created once on mount and torn down on unmount.
 */
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || '';

export function useWebSocket() {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [latencyMs, setLatencyMs] = useState(null);

  useEffect(() => {
    const socket = io(BACKEND_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10_000,
    });

    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    // Measure round-trip latency
    let pingInterval;
    socket.on('connect', () => {
      pingInterval = setInterval(() => {
        const start = Date.now();
        socket.emit('ping_latency', null, () => {
          setLatencyMs(Date.now() - start);
        });
      }, 5000);
    });

    socket.on('disconnect', () => {
      clearInterval(pingInterval);
    });

    return () => {
      clearInterval(pingInterval);
      socket.disconnect();
    };
  }, []);

  return { socket: socketRef.current, connected, latencyMs };
}
