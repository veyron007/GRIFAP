import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

export async function login(credentials) {
  const response = await api.post('/auth/login', credentials);
  return response.data;
}

export async function fetchRiskScores(params = {}) {
  const response = await api.get('/analytics/risk-scores', { params });
  return response.data.riskScores;
}

export async function fetchRiskSummary() {
  const response = await api.get('/analytics/summary');
  return response.data;
}

export async function fetchForecast() {
  const response = await api.get('/analytics/forecast');
  return response.data.forecast;
}

export async function fetchNetwork(taxpayerId) {
  const response = await api.get(`/analytics/network/${taxpayerId}`);
  return response.data;
}

export async function ingestData(payload) {
  const response = await api.post('/data/ingest', payload);
  return response.data;
}

export async function fetchIngestionSources() {
  const response = await api.get('/data/sources');
  return response.data.sources;
}

export default api;
