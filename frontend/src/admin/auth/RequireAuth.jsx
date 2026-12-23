// Protected route: signed-in admins only; everyone else goes to /admin/login
// (and comes back to the page they wanted after signing in).
import { Navigate, useLocation } from 'react-router';
import { API_URL } from '../../services/api';
import { useAuth } from './AuthContext';
import ReauthDialog from './ReauthDialog';

export function WakingNote() {
  return (
    <p className="adm-muted adm-waking">
      Waking up the server… The free hosting plan pauses it when nobody has visited for a while. This can take up to a minute; please keep this page open.
    </p>
  );
}

export default function RequireAuth({ children }) {
  const { status, error, retry, slow } = useAuth();
  const location = useLocation();

  if (status === 'checking') {
    return (
      <div className="adm-center" role="status">
        <span className="adm-spinner" aria-label="Checking your session" />
        {slow && <WakingNote />}
      </div>
    );
  }

  if (status === 'offline') {
    return (
      <div className="adm-center">
        <div className="adm-card adm-offline">
          <h1>Can&apos;t reach the server</h1>
          <p>
            The admin panel talks to the API at <code>{API_URL || '(VITE_API_URL not set)'}</code>. It did not answer within 90 seconds: check the backend
            service on Render (and the MongoDB Atlas network access list).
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
