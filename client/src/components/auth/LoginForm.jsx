import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Play } from 'lucide-react';

export default function LoginForm() {
  const navigate  = useNavigate();
  const { login } = useAuth();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function performLogin(loginEmail, loginPassword) {
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/login', { email: loginEmail, password: loginPassword });
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      console.error('[Login Error]', err);
      const msg = err.response?.data?.message || err.message || 'Login failed — please try again';
      setError(`${msg} [URL: ${api.defaults.baseURL}/auth/login]`);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    performLogin(email, password);
  }

  function handleDemoLogin() {
    setEmail('demo@careerpulse.ai');
    setPassword('DemoAccount123!');
    performLogin('demo@careerpulse.ai', 'DemoAccount123!');
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <label htmlFor="login-email" className="cp-label">Email address</label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="cp-input font-mono text-xs"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="cp-label">Password</label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="cp-input font-mono text-xs"
          placeholder="••••••••"
        />
      </div>

      {error && <p className="cp-field-error font-mono break-all">{error}</p>}

      <div className="space-y-2 mt-1">
        <button type="submit" className="cp-btn-primary w-full py-2.5 text-xs font-semibold" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign In'}
        </button>

        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={loading}
          className="cp-btn-ghost w-full py-2.5 text-xs font-mono font-medium flex items-center justify-center gap-1.5 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-zinc-500 text-zinc-700 dark:text-zinc-300"
        >
          <Play className="w-3.5 h-3.5 text-zinc-500 fill-zinc-500" />
          Try Demo Account (One-Click)
        </button>
      </div>

      <p className="text-center text-xs text-zinc-500 dark:text-zinc-400 mt-2">
        Don't have an account?{' '}
        <Link to="/signup" className="text-zinc-900 dark:text-white font-medium hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  );
}
