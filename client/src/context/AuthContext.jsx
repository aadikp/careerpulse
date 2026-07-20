import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(null);
  const [loading, setLoading] = useState(true);

  // Re-validate stored token on initial app load
  useEffect(() => {
    const stored = localStorage.getItem('cp_token');
    if (!stored) {
      setLoading(false);
      return;
    }
    
    api.get('/auth/me')
      .then(({ data }) => {
        if (data.success) {
          setUser(data.user);
          setToken(stored);
        } else {
          localStorage.removeItem('cp_token');
        }
      })
      .catch(() => {
        localStorage.removeItem('cp_token');
      })
      .finally(() => setLoading(false));
  }, []);

  function login(newToken, newUser) {
    localStorage.setItem('cp_token', newToken);
    setToken(newToken);
    setUser(newUser);
  }

  function logout() {
    localStorage.removeItem('cp_token');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
