/**
 * MatchDetailsPage — shows detailed view of a single match.
 * Subscribes to real-time events for the specific match.
 */
import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { fetchFixture } from '../utils/api';
import '../styles/LiveScoreCard.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || '';

export default function MatchDetailsPage() {
  const { sport, id } = useParams();
  const navigate = useNavigate();
  const [fixture, setFixture] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  // ── Fetch fixture details ─────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);
    fetchFixture(sport, id)
      .then((data) => setFixture(data?.data ?? data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [sport, id]);

  // ── Socket.IO match room subscription ────────────────────────────────────
  useEffect(() => {
    const socket = io(BACKEND_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => socket.emit('join_match', { matchId: id }));

    socket.on('score_update', (payload) => {
      const updated = payload.match ?? payload.matches?.find((m) => String(m.id) === id);
      if (updated) setFixture((prev) => ({ ...prev, ...updated }));
    });

    socket.on('match_event', (payload) => {
      if (String(payload.matchId) === id) {
        setEvents((prev) => [payload.event, ...prev].slice(0, 30));
      }
    });

    socket.on('match_status', (payload) => {
      if (String(payload.matchId) === id) {
        setFixture((prev) => ({ ...prev, state: { ...prev?.state, state: payload.status } }));
      }
    });

    return () => {
      socket.emit('leave_match', { matchId: id });
      socket.disconnect();
    };
  }, [id]);

  if (loading) return <div className="loading-spinner">Loading match details…</div>;
  if (error) return <div className="error-banner">⚠️ {error} <button onClick={() => navigate(-1)}>← Back</button></div>;
  if (!fixture) return null;

  const data = fixture?.data ?? fixture;

  return (
    <div className="match-details-page">
      <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>

      <div className="match-details-header">
        <h2>Match #{data?.id} <span className="fixture-id">Fixture: {data?.id}</span></h2>
        <span className="match-state">{data?.state?.short_name ?? data?.state?.state ?? 'Upcoming'}</span>
      </div>

      {sport === 'football' && (
        <div className="football-detail">
          <div className="score-display">
            <span className="detail-team">{data?.participants?.[0]?.name ?? 'Home'}</span>
            <span className="detail-score">
              {data?.scores?.[0]?.score?.goals ?? '-'} – {data?.scores?.[1]?.score?.goals ?? '-'}
            </span>
            <span className="detail-team">{data?.participants?.[1]?.name ?? 'Away'}</span>
          </div>
        </div>
      )}

      {sport === 'cricket' && (
        <div className="cricket-detail">
          <div className="cricket-innings">
            {data?.scores?.map((s, i) => (
              <div key={i} className="innings-row">
                <strong>{s.participant_name ?? `Team ${i + 1}`}</strong>
                &nbsp;{s.runs ?? '-'}/{s.wickets ?? '-'} ({s.overs ?? '?'} ov)
              </div>
            ))}
          </div>
        </div>
      )}

      {events.length > 0 && (
        <div className="match-events">
          <h3>Live Events</h3>
          <ul className="events-list">
            {events.map((ev, i) => (
              <li key={i} className="event-item">
                <span className="event-min">{ev.minute ?? '?'}′</span>
                <span className="event-type">{ev.type ?? ev.type_id}</span>
                <span className="event-player">{ev.player?.name ?? ev.player_name ?? ''}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
