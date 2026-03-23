/**
 * useRealtimeScores — subscribes to real-time score updates for a sport.
 *
 * On mount it:
 *   1. Fetches the initial scores via REST.
 *   2. Joins the Socket.IO room for the sport.
 *   3. Merges incoming `score_update` events into local state.
 *
 * Returns { matches, loading, error, lastUpdate }.
 */
import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { fetchLiveScores } from '../utils/api';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || '';

export function useRealtimeScores(sport) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const socketRef = useRef(null);

  const mergeMatches = useCallback((incoming) => {
    setMatches((prev) => {
      const map = new Map(prev.map((m) => [m.id, m]));
      incoming.forEach((m) => map.set(m.id, m));
      return Array.from(map.values());
    });
    setLastUpdate(new Date());
  }, []);

  // ── Initial REST fetch ────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchLiveScores(sport)
      .then((data) => {
        const arr = Array.isArray(data) ? data : data?.data ?? [];
        setMatches(arr);
        setLastUpdate(new Date());
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [sport]);

  // ── Socket.IO subscription ────────────────────────────────────────────────
  useEffect(() => {
    const socket = io(BACKEND_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: Infinity,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join_sport', { sport });
    });

    socket.on('score_update', (payload) => {
      if (payload.sport !== sport) return;
      const incoming = payload.matches ?? (payload.match ? [payload.match] : []);
      if (incoming.length > 0) mergeMatches(incoming);
    });

    socket.on('match_event', (payload) => {
      // Re-trigger a data refresh could be added here if needed
      setLastUpdate(new Date());
    });

    return () => {
      socket.emit('leave_sport', { sport });
      socket.disconnect();
    };
  }, [sport, mergeMatches]);

  return { matches, loading, error, lastUpdate };
}
