// Protected route: signed-in admins only; everyone else goes to /admin/login
// (and comes back to the page they wanted after signing in).
import { Navigate, useLocation } from 'react-router';
import { API_URL } from '../../services/api';
import { useAuth } from './AuthContext';
import ReauthDialog from './ReauthDialog';

export default function RequireAuth({ children }) {
  const { status, error, retry } = useAuth();
  const location = useLocation();

  if (status === 'checking') {
    return (
      <div className="adm-center" role="status">
        <span className="adm-spinner" aria-label="Checking your session" />
      </div>
    );
  }

  if (status === 'offline') {
    return (
      <div className="adm-center">
        <div className="adm-card adm-offline">
          <h1>Can&apos;t reach the server</h1>
          <p>
            The admin panel talks to the API at <code>{API_URL || '(VITE_API_URL not set)'}</code>. Is the backend running?
          </p>
          <p className="adm-muted">{error}</p>
          <button type="button" className="adm-btn adm-btn--primary" onClick={retry}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (status !== 'authed' && status !== 'expired') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search }} />;
  }
  // Same tree for authed + expired, so the page is NOT remounted (edits survive)
  return (
    <>
      {children}
      {status === 'expired' && <ReauthDialog />}
    </>
  );
}
