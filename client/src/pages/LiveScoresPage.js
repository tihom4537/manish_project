/**
 * LiveScoresPage — shows live football and cricket matches side-by-side.
 * Scores update in real-time via Socket.IO.
 */
import React, { useState } from 'react';
import { useRealtimeScores } from '../hooks/useRealtimeScores';
import LiveScoreCard from '../components/LiveScoreCard';
import '../styles/LiveScoreCard.css';

function SportPanel({ sport, label, icon }) {
  const { matches, loading, error, lastUpdate } = useRealtimeScores(sport);

  return (
    <section className="sport-panel">
      <div className="sport-panel__header">
        <h2>{icon} {label}</h2>
        {lastUpdate && (
          <span className="last-update">
            Updated {lastUpdate.toLocaleTimeString()}
          </span>
        )}
      </div>

      {loading && <div className="loading-spinner">Loading {label} scores…</div>}
      {error && <div className="error-banner">⚠️ {error}</div>}

      {!loading && !error && matches.length === 0 && (
        <div className="no-matches">No live {label.toLowerCase()} matches right now.</div>
      )}

      <div className="matches-grid">
        {matches.map((match) => (
          <LiveScoreCard key={match.id} match={match} sport={sport} />
        ))}
      </div>
    </section>
  );
}

export default function LiveScoresPage() {
  const [activeTab, setActiveTab] = useState('both');

  return (
    <div className="livescores-page">
      <div className="page-header">
        <h1>🔴 Live Scores</h1>
        <div className="tab-bar">
          <button className={activeTab === 'both' ? 'tab active' : 'tab'} onClick={() => setActiveTab('both')}>All</button>
          <button className={activeTab === 'football' ? 'tab active' : 'tab'} onClick={() => setActiveTab('football')}>⚽ Football</button>
          <button className={activeTab === 'cricket' ? 'tab active' : 'tab'} onClick={() => setActiveTab('cricket')}>🏏 Cricket</button>
        </div>
      </div>

      <div className={`sports-layout ${activeTab === 'both' ? 'two-columns' : 'one-column'}`}>
        {(activeTab === 'both' || activeTab === 'football') && (
          <SportPanel sport="football" label="Football" icon="⚽" />
        )}
        {(activeTab === 'both' || activeTab === 'cricket') && (
          <SportPanel sport="cricket" label="Cricket" icon="🏏" />
        )}
      </div>
    </div>
  );
}
