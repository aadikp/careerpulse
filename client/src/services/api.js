import axios from 'axios';

// Same-origin relative API endpoint proxied by Vercel rewrites (bypasses Brave Shields & cross-site CORS blocks)
const api = axios.create({
  baseURL: '/api',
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
