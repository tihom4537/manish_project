/**
 * ConnectionStatus — displays a coloured dot + latency badge
 * to show the WebSocket connection state.
 */
import React from 'react';
import '../styles/LiveScoreCard.css';

export default function ConnectionStatus({ connected, latencyMs }) {
  return (
    <div className="connection-status">
      <span className={`status-dot ${connected ? 'dot-connected' : 'dot-disconnected'}`} />
      <span className="status-label">{connected ? 'Live' : 'Reconnecting…'}</span>
      {connected && latencyMs != null && (
        <span className="latency-badge">{latencyMs}ms</span>
      )}
    </div>
  );
}
