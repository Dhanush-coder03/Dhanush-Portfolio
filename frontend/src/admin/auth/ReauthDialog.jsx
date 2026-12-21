// Shown over the current page when the session expires: sign in again
// without leaving the page, so unsaved edits are not lost.
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from './AuthContext';

export default function ReauthDialog() {
  const { user, login, logout } = useAuth();
  const ref = useRef(null);
  const passwordRef = useRef(null);
  const [email, setEmail] = useState(user?.email ?? '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
    passwordRef.current?.focus(); // email is prefilled: start in the password field
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email.trim(), password);
      toast.success('Signed in again. You can save your changes now.');
    } catch (err) {
      setError(err.details?.map((d) => d.message).join(' · ') || err.message);
      setBusy(false);
    }
  }

  return (
    <dialog ref={ref} className="adm-dialog" onCancel={(e) => e.preventDefault()} aria-labelledby="reauth-title">
      <form onSubmit={onSubmit} className="adm-reauth">
        <h2 id="reauth-title" className="adm-dialog__title">
          Session expired
        </h2>
        <p className="adm-dialog__msg">Sign in again to continue. Your unsaved changes on this page are kept.</p>
        <label className="adm-label" htmlFor="reauth-email">
          Email
        </label>
        <input id="reauth-email" className="adm-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label className="adm-label" htmlFor="reauth-password">
          Password
        </label>
        <input
          id="reauth-password"
          ref={passwordRef}
          className="adm-input"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && (
          <p className="adm-error adm-error--box" role="alert">
            {error}
          </p>
        )}
        <div className="adm-dialog__actions">
          <button type="button" className="adm-btn adm-btn--ghost" onClick={logout} disabled={busy}>
            Go to login page
          </button>
          <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
