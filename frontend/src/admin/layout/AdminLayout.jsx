// Sidebar + top bar around every signed-in admin page.
import { Suspense, useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { FiExternalLink, FiGrid, FiInbox, FiLogOut, FiMenu, FiUser, FiX } from 'react-icons/fi';
import { api } from '../../services/api';
import { useAuth } from '../auth/AuthContext';
import { RESOURCES } from '../resources';

const TITLES = {
  '': 'Dashboard',
  profile: 'Profile',
  messages: 'Messages',
  ...Object.fromEntries(RESOURCES.map((r) => [r.key, r.label])),
};

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [stats, setStats] = useState(null);

  const section = location.pathname.replace(/^\/admin\/?/, '').split('/')[0];
  const title = TITLES[section] ?? 'Admin';

  // Dashboard numbers + unread badge; pages can call refreshStats() after changes
  const refreshStats = useCallback(() => {
    api('/admin/stats')
      .then(setStats)
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshStats();
  }, [refreshStats, location.pathname]);

  useEffect(() => setMenuOpen(false), [location.pathname]); // close mobile menu on navigate

  const unread = stats?.messages.unread ?? 0;
  const link = ({ isActive }) => `adm-nav__link ${isActive ? 'is-active' : ''}`;

  return (
    <div className={`adm-shell ${menuOpen ? 'menu-open' : ''}`}>
      <aside className="adm-side" aria-label="Admin navigation">
        <div className="adm-side__brand">
          <span className="adm-logo">A</span>
          <span>
            Portfolio <strong>Admin</strong>
          </span>
          <button type="button" className="adm-iconbtn adm-side__close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <FiX />
          </button>
        </div>
        <nav className="adm-nav">
          <NavLink to="/admin" end className={link}>
            <FiGrid aria-hidden="true" /> Dashboard
          </NavLink>
          <NavLink to="/admin/profile" className={link}>
            <FiUser aria-hidden="true" /> Profile
          </NavLink>
          <p className="adm-nav__group">Content</p>
          {RESOURCES.map((r) => (
            <NavLink key={r.key} to={`/admin/${r.key}`} className={link}>
              <r.icon aria-hidden="true" /> {r.label}
            </NavLink>
          ))}
          <p className="adm-nav__group">Inbox</p>
          <NavLink to="/admin/messages" className={link}>
            <FiInbox aria-hidden="true" /> Messages
            {unread > 0 && (
              <span className="adm-badge" aria-label={`${unread} unread`}>
                {unread}
              </span>
            )}
          </NavLink>
        </nav>
      </aside>
      <button type="button" className="adm-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} tabIndex={-1} />

      <div className="adm-main">
        <header className="adm-top">
          <button type="button" className="adm-iconbtn adm-top__menu" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <FiMenu />
          </button>
          <h1 className="adm-top__title">{title}</h1>
          <a className="adm-btn adm-btn--ghost" href="/" target="_blank" rel="noopener noreferrer">
            <FiExternalLink aria-hidden="true" /> <span className="adm-hide-sm">Preview site</span>
          </a>
          <span className="adm-top__user adm-hide-sm" title={user?.email}>
            {user?.email}
          </span>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={logout}>
            <FiLogOut aria-hidden="true" /> <span className="adm-hide-sm">Log out</span>
          </button>
        </header>

        <main className="adm-content">
          <Suspense
            fallback={
              <div className="adm-center adm-center--inline">
                <span className="adm-spinner" />
              </div>
            }
          >
            <Outlet context={{ stats, refreshStats }} />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
