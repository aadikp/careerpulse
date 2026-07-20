import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://careerpulse-backend-q9wj.onrender.com/api',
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
