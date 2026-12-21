// Admin session state. The JWT itself lives in an httpOnly cookie the browser
// manages; here we only track who is signed in (asked from GET /api/auth/me).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { api, UNAUTHORIZED_EVENT } from '../../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // checking | authed | expired | anon | offline
  // "expired": the session ended while a page was open. The page stays mounted
  // (unsaved edits are kept) and a sign-in dialog appears on top of it.
  const [state, setState] = useState({ status: 'checking', user: null, error: '' });
  const statusRef = useRef('checking');
  statusRef.current = state.status;

  const check = useCallback(async () => {
    setState((s) => ({ ...s, status: 'checking' }));
    try {
      const { user } = await api('/auth/me', { notifyUnauthorized: false, timeout: 8000 });
      setState({ status: 'authed', user, error: '' });
    } catch (err) {
      setState({ status: err.status === 0 ? 'offline' : 'anon', user: null, error: err.message });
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
      setState((s) => ({ ...s, status: 'expired' })); // keep user so the dialog can prefill the email
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const { user } = await api('/auth/login', { method: 'POST', body: { email, password }, notifyUnauthorized: false, timeout: 15000 });
    setState({ status: 'authed', user, error: '' });
    return user;
  }, []);

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST', notifyUnauthorized: false }).catch(() => {});
    setState({ status: 'anon', user: null, error: '' });
  }, []);

  const value = useMemo(() => ({ ...state, login, logout, retry: check }), [state, login, logout, check]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
