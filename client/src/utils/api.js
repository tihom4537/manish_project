/**
 * API utility functions for the frontend.
 * The CRA proxy forwards /api/* to the backend at localhost:3001.
 */
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL || '',
  timeout: 10_000,
});

export async function fetchLiveScores(sport) {
  const { data } = await api.get(`/api/${sport}/livescores`);
  return data.data;
}

export async function fetchFixture(sport, id, include = '') {
  const params = include ? { include } : {};
  const { data } = await api.get(`/api/${sport}/fixtures/${id}`, { params });
  return data.data;
}
