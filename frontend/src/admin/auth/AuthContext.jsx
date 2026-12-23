// Admin session state. The JWT itself lives in an httpOnly cookie the browser
// manages; here we only track who is signed in (asked from GET /api/auth/me).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { api, setAuthToken, UNAUTHORIZED_EVENT } from '../../services/api';

// Free hosting (Render) puts the API to sleep when idle; the first request
// then waits ~30-60 s while it boots. Wait that long instead of giving up,
// and say what is happening after a few seconds.
const WAKE_TIMEOUT = 90000;
const SLOW_AFTER = 3000;

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // checking | authed | expired | anon | offline
  // "expired": the session ended while a page was open. The page stays mounted
  // (unsaved edits are kept) and a sign-in dialog appears on top of it.
  const [state, setState] = useState({ status: 'checking', user: null, error: '' });
  const [slow, setSlow] = useState(false); // server is waking up
  const statusRef = useRef('checking');
  statusRef.current = state.status;

  const check = useCallback(async () => {
    setState((s) => ({ ...s, status: 'checking' }));
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER);
    try {
      const { user } = await api('/auth/me', { notifyUnauthorized: false, timeout: WAKE_TIMEOUT, wake: true });
      setState({ status: 'authed', user, error: '' });
    } catch (err) {
      if (err.status === 401) setAuthToken(null);
      setState({ status: err.status === 0 ? 'offline' : 'anon', user: null, error: err.message });
    } finally {
      clearTimeout(timer);
      setSlow(false);
    }
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  // Any admin request that comes back 401 = the session ended (expired, or signed out elsewhere)
  useEffect(() => {
    const onUnauthorized = () => {
      if (statusRef.current !== 'authed') return;
      toast.error('Your session expired. Please sign in again.', { id: 'session-expired' });
      setAuthToken(null);
      setState((s) => ({ ...s, status: 'expired' })); // keep user so the dialog can prefill the email
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER);
    try {
      const { user, token } = await api('/auth/login', { method: 'POST', body: { email, password }, notifyUnauthorized: false, timeout: WAKE_TIMEOUT, wake: true });
      setAuthToken(token);
      setState({ status: 'authed', user, error: '' });
      return user;
    } finally {
      clearTimeout(timer);
      setSlow(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST', notifyUnauthorized: false }).catch(() => {});
    setAuthToken(null);
    setState({ status: 'anon', user: null, error: '' });
  }, []);

  const value = useMemo(() => ({ ...state, slow, login, logout, retry: check }), [state, slow, login, logout, check]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
