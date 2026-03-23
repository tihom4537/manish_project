/**
 * LiveScoreCard — generic wrapper that routes to sport-specific components.
 */
import React from 'react';
import FootballMatch from './FootballMatch';
import CricketMatch from './CricketMatch';

export default function LiveScoreCard({ match, sport }) {
  if (sport === 'football') return <FootballMatch match={match} />;
  if (sport === 'cricket') return <CricketMatch match={match} />;
  return null;
}
