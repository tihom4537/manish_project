/**
 * FootballMatch — renders a single football match card.
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/LiveScoreCard.css';

function getTeamName(participants, side) {
  if (!Array.isArray(participants)) return '—';
  const team = participants.find((p) => p.meta?.location === side || p.location === side);
  return team?.name ?? team?.short_name ?? '—';
}

function getScore(scores, side) {
  if (!Array.isArray(scores)) return '-';
  const s = scores.find(
    (sc) => (sc.type?.code === '2ND_HALF' || sc.type?.code === 'CURRENT') && sc.participant === side
  ) ?? scores.find((sc) => sc.participant === side);
  return s?.score?.goals ?? s?.goals ?? '-';
}

export default function FootballMatch({ match }) {
  const navigate = useNavigate();
  const homeTeam = getTeamName(match.participants, 'home');
  const awayTeam = getTeamName(match.participants, 'away');
  const homeScore = getScore(match.scores, 'home');
  const awayScore = getScore(match.scores, 'away');
  const minute = match.periods?.currentPeriod ?? match.minute ?? null;
  const isLive = match.state?.short_name === 'LIVE' || match.state?.state === 'inprogress';

  return (
    <div
      className={`match-card football-card ${isLive ? 'match-card--live' : ''}`}
      onClick={() => navigate(`/match/football/${match.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/match/football/${match.id}`)}
    >
      <div className="match-card__header">
        {isLive && <span className="live-badge">🔴 LIVE</span>}
        {minute && <span className="match-minute">{minute}′</span>}
        <span className="match-id">ID: {match.id}</span>
      </div>

      <div className="match-card__teams">
        <span className="team home-team">{homeTeam}</span>
        <span className="match-score">
          <span className={homeScore > awayScore ? 'score winning' : 'score'}>{homeScore}</span>
          <span className="score-separator"> – </span>
          <span className={awayScore > homeScore ? 'score winning' : 'score'}>{awayScore}</span>
        </span>
        <span className="team away-team">{awayTeam}</span>
      </div>

      <div className="match-card__footer">
        <span className="match-status">{match.state?.short_name ?? match.state?.state ?? 'Upcoming'}</span>
        {match.league && <span className="match-league">{match.league.name}</span>}
      </div>
    </div>
  );
}
