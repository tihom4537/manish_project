/**
 * CricketMatch — renders a single cricket match card.
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/LiveScoreCard.css';

function getTeamName(participants, side) {
  if (!Array.isArray(participants)) return '—';
  const team = participants.find((p) => p.meta?.location === side || p.location === side);
  return team?.name ?? team?.short_name ?? '—';
}

function getRunsWickets(scores, side) {
  if (!Array.isArray(scores)) return null;
  const s = scores.find((sc) => sc.participant === side || sc.team_id === side);
  if (!s) return null;
  return { runs: s.runs ?? s.score ?? '-', wickets: s.wickets ?? '-', overs: s.overs ?? null };
}

export default function CricketMatch({ match }) {
  const navigate = useNavigate();
  const homeTeam = getTeamName(match.participants, 'home');
  const awayTeam = getTeamName(match.participants, 'away');
  const homeScore = getRunsWickets(match.scores, 'home');
  const awayScore = getRunsWickets(match.scores, 'away');
  const isLive = match.live ?? match.state?.state === 'inprogress';

  const scoreLabel = (info) => {
    if (!info) return '-';
    return `${info.runs}/${info.wickets}${info.overs ? ` (${info.overs})` : ''}`;
  };

  return (
    <div
      className={`match-card cricket-card ${isLive ? 'match-card--live' : ''}`}
      onClick={() => navigate(`/match/cricket/${match.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/match/cricket/${match.id}`)}
    >
      <div className="match-card__header">
        {isLive && <span className="live-badge">🔴 LIVE</span>}
        <span className="sport-icon">🏏</span>
        <span className="match-id">ID: {match.id}</span>
      </div>

      <div className="match-card__teams cricket-teams">
        <div className="cricket-team-row">
          <span className="team home-team">{homeTeam}</span>
          <span className="cricket-score">{scoreLabel(homeScore)}</span>
        </div>
        <div className="cricket-team-row">
          <span className="team away-team">{awayTeam}</span>
          <span className="cricket-score">{scoreLabel(awayScore)}</span>
        </div>
      </div>

      {match.toss && (
        <div className="match-card__toss">🪙 {match.toss}</div>
      )}

      <div className="match-card__footer">
        <span className="match-status">{match.status ?? match.state?.state ?? 'Upcoming'}</span>
      </div>
    </div>
  );
}
