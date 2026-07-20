import axios from 'axios';

let envUrl = import.meta.env.VITE_API_URL;

// Force absolute Render URL if envUrl is missing or relative (e.g. '/api')
if (!envUrl || envUrl.startsWith('/')) {
  envUrl = 'https://careerpulse-backend-q9wj.onrender.com/api';
}

let rawBaseURL = envUrl.trim().replace(/\/+$/, '');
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
