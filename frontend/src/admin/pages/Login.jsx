import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { FiEye, FiEyeOff, FiLock } from 'react-icons/fi';
import { useAuth } from '../auth/AuthContext';
import { WakingNote } from '../auth/RequireAuth';

export default function Login() {
  const { status, login, slow } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from && location.state.from !== '/admin/login' ? location.state.from : '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (status === 'authed') return <Navigate to={from} replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) return setError('Enter your email and password.');
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        err.status === 0
          ? 'Cannot reach the server. Please try again in a minute.'
          : err.details?.map((d) => d.message).join(' · ') || err.message,
      );
      setBusy(false);
    }
  }

  return (
    <main className="adm-login">
      <form className="adm-card adm-login__card" onSubmit={onSubmit} noValidate>
        <span className="adm-logo adm-logo--lg" aria-hidden="true">
          <FiLock />
        </span>
        <h1>Admin sign in</h1>
        <p className="adm-muted">Manage the content of your portfolio.</p>

        <label className="adm-label" htmlFor="login-email">
          Email
        </label>
        <input
          id="login-email"
          className="adm-input"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus
          required
        />

        <label className="adm-label" htmlFor="login-password">
          Password
        </label>
        <div className="adm-password">
          <input
            id="login-password"
            className="adm-input"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="button" className="adm-iconbtn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
            {show ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>

        {error && (
          <p className="adm-error adm-error--box" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="adm-btn adm-btn--primary adm-btn--block" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        {busy && slow && <WakingNote />}
        <a className="adm-login__back" href="/">
          ← Back to the site
        </a>
      </form>
    </main>
  );
}
