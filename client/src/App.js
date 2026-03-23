import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import LiveScoresPage from './pages/LiveScoresPage';
import MatchDetailsPage from './pages/MatchDetailsPage';
import ConnectionStatus from './components/ConnectionStatus';
import { useWebSocket } from './hooks/useWebSocket';
import './styles/App.css';

export default function App() {
  const { connected, latencyMs } = useWebSocket();

  return (
    <BrowserRouter>
      <div className="app">
        <header className="app-header">
          <div className="header-brand">
            <span className="brand-icon">⚽🏏</span>
            <h1 className="brand-name">LiveScore</h1>
            <span className="brand-tag">Real-Time</span>
          </div>
          <nav className="app-nav">
            <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              🏠 Live Scores
            </NavLink>
          </nav>
          <ConnectionStatus connected={connected} latencyMs={latencyMs} />
        </header>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<LiveScoresPage />} />
            <Route path="/match/:sport/:id" element={<MatchDetailsPage />} />
          </Routes>
        </main>

        <footer className="app-footer">
          <p>Powered by Sportmonks API · Real-time via Socket.IO · Redis cached</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}
