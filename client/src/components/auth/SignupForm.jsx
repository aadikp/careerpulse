// client/src/components/auth/SignupForm.jsx
// Email + password signup form.
// Mirrors LoginForm structure; client-side length check mirrors the server's 6-char rule.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function SignupForm() {
  const navigate  = useNavigate();
  const { login } = useAuth();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // Client-side guard — mirrors server validation so the user sees the error instantly
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/signup', { email, password });
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Signup failed — please try again';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <label htmlFor="signup-email" className="cp-label">Email address</label>
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="cp-input"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="signup-password" className="cp-label">Password</label>
        <input
          id="signup-password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="cp-input"
          placeholder="Minimum 6 characters"
        />
        <p style={{ fontSize: '0.8125rem', color: 'var(--cp-text-secondary)', marginTop: '0.25rem' }}>
          Minimum 6 characters
        </p>
      </div>

      {error && <p className="cp-field-error">{error}</p>}

      <button type="submit" className="cp-btn-primary" disabled={loading}>
        {loading ? 'Creating account…' : 'Create account'}
      </button>

      <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--cp-text-secondary)' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--cp-primary)', fontWeight: 500 }}>
          Sign in
        </Link>
      </p>
    </form>
  );
}
