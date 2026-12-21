import { Link, useOutletContext } from 'react-router';
import { FiAlertCircle, FiArrowRight, FiCheckCircle, FiExternalLink, FiInbox, FiUser } from 'react-icons/fi';
import { RESOURCES } from '../resources';

const fmt = (iso) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'never');

export default function Dashboard() {
  const { stats } = useOutletContext();

  if (!stats) {
    return (
      <div className="adm-center adm-center--inline">
        <span className="adm-spinner" aria-label="Loading dashboard" />
      </div>
    );
  }

  const checks = [
    { ok: stats.profile?.hasHeroPhoto, label: 'Hero photo uploaded', fix: 'Upload a transparent PNG portrait' },
    { ok: stats.profile?.hasResume, label: 'Resume PDF uploaded', fix: 'Upload your resume so the View Resume buttons appear' },
  ];

  return (
    <div className="adm-stack">
      <section className="adm-dash-hero adm-card">
        <div>
          <h2>Welcome back</h2>
          <p className="adm-muted">Profile last updated {fmt(stats.profile?.updatedAt)}.</p>
        </div>
        <div className="adm-row">
          <Link to="/admin/profile" className="adm-btn adm-btn--primary">
            <FiUser aria-hidden="true" /> Edit profile
          </Link>
          <a href="/" target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn--ghost">
            <FiExternalLink aria-hidden="true" /> Preview site
          </a>
        </div>
      </section>

      <section className="adm-card">
        <h2 className="adm-h2">Setup checklist</h2>
        <ul className="adm-checklist">
          {checks.map((c) => (
            <li key={c.label} className={c.ok ? 'is-ok' : 'is-todo'}>
              {c.ok ? <FiCheckCircle aria-hidden="true" /> : <FiAlertCircle aria-hidden="true" />}
              <span>
                <strong>{c.label}</strong>
                {!c.ok && <em>{c.fix}</em>}
              </span>
              {!c.ok && (
                <Link to="/admin/profile" className="adm-link">
                  Fix <FiArrowRight aria-hidden="true" />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="adm-h2">Content</h2>
        <div className="adm-tiles">
          <Link to="/admin/messages" className="adm-tile adm-tile--accent">
            <FiInbox aria-hidden="true" />
            <span className="adm-tile__num">{stats.messages.unread}</span>
            <span className="adm-tile__label">Unread messages</span>
            <span className="adm-tile__sub">{stats.messages.total} total</span>
          </Link>
          {RESOURCES.map((r) => {
            const s = stats.resources[r.key] ?? { total: 0, hidden: 0 };
            return (
              <Link key={r.key} to={`/admin/${r.key}`} className="adm-tile">
                <r.icon aria-hidden="true" />
                <span className="adm-tile__num">{s.total}</span>
                <span className="adm-tile__label">{r.label}</span>
                <span className="adm-tile__sub">
                  {r.section}
                  {s.hidden > 0 && ` · ${s.hidden} hidden`}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
