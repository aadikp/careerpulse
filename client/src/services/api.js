import axios from 'axios';

// Resolve and normalize base API URL regardless of how environment variables are formatted
let rawBaseURL = import.meta.env.VITE_API_URL || 'https://careerpulse-backend-q9wj.onrender.com/api';
rawBaseURL = rawBaseURL.trim().replace(/\/+$/, '');

if (!rawBaseURL.endsWith('/api')) {
  rawBaseURL += '/api';
}

const api = axios.create({
  baseURL: rawBaseURL,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor automatically attaches stored JWT Authorization header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cp_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
