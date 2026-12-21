// Contact-form inbox: newest first, unread filter, search, open to read
// (marks as read), reply by email, mark unread, delete with confirm.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router';
import { toast } from 'sonner';
import { FiArrowLeft, FiCornerUpLeft, FiInbox, FiMail, FiSearch, FiTrash2 } from 'react-icons/fi';
import { api } from '../../services/api';
import ConfirmDialog from '../ui/ConfirmDialog';

const when = (iso) => {
  const d = new Date(iso);
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay ? d.toLocaleTimeString(undefined, { timeStyle: 'short' }) : d.toLocaleDateString(undefined, { dateStyle: 'medium' });
};

export default function MessagesPage() {
  const { refreshStats } = useOutletContext();
  const [messages, setMessages] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoadError('');
    api('/admin/messages')
      .then(setMessages)
      .catch((err) => setLoadError(err.message));
  }, []);
  useEffect(load, [load]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (messages ?? []).filter(
      (m) => (filter === 'all' || !m.read) && (!q || `${m.name} ${m.email} ${m.phone || ''} ${m.message}`.toLowerCase().includes(q)),
    );
  }, [messages, filter, query]);
  const unread = (messages ?? []).filter((m) => !m.read).length;
  const open = messages?.find((m) => m.id === openId) ?? null;

  const setRead = async (m, read, quiet = false) => {
    setMessages((list) => list.map((x) => (x.id === m.id ? { ...x, read } : x)));
    try {
      await api(`/admin/messages/${m.id}`, { method: 'PATCH', body: { read } });
      if (!quiet) toast.success(read ? 'Marked as read' : 'Marked as unread');
      refreshStats();
    } catch (err) {
      setMessages((list) => list.map((x) => (x.id === m.id ? { ...x, read: m.read } : x)));
      if (err.status !== 401) toast.error(err.message);
    }
  };

  const openMessage = (m) => {
    setOpenId(m.id);
    if (!m.read) setRead(m, true, true);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api(`/admin/messages/${toDelete.id}`, { method: 'DELETE' });
      setMessages((list) => list.filter((x) => x.id !== toDelete.id));
      if (openId === toDelete.id) setOpenId(null);
      toast.success('Message deleted');
      setToDelete(null);
      refreshStats();
    } catch (err) {
      if (err.status !== 401) toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loadError) {
    return (
      <div className="adm-card adm-empty">
        <h2>Couldn&apos;t load messages</h2>
        <p className="adm-muted">{loadError}</p>
        <button type="button" className="adm-btn adm-btn--primary" onClick={load}>
          Try again
        </button>
      </div>
    );
  }
  if (!messages) {
    return (
      <div className="adm-center adm-center--inline">
        <span className="adm-spinner" aria-label="Loading messages" />
      </div>
    );
  }

  return (
    <div className="adm-stack">
      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist" aria-label="Filter messages">
          <button type="button" role="tab" aria-selected={filter === 'all'} className={filter === 'all' ? 'is-active' : ''} onClick={() => setFilter('all')}>
            All <span>{messages.length}</span>
          </button>
          <button type="button" role="tab" aria-selected={filter === 'unread'} className={filter === 'unread' ? 'is-active' : ''} onClick={() => setFilter('unread')}>
            Unread <span>{unread}</span>
          </button>
        </div>
        <div className="adm-search">
          <FiSearch aria-hidden="true" />
          <input className="adm-input" type="search" placeholder="Search messages" aria-label="Search messages" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="adm-card adm-empty">
          <FiInbox className="adm-empty__icon" aria-hidden="true" />
          <h2>No messages yet</h2>
          <p className="adm-muted">Messages sent from the contact form on your site appear here.</p>
        </div>
      ) : (
        <div className={`adm-inbox ${open ? 'has-open' : ''}`}>
          <ul className="adm-card adm-card--flush adm-inbox__list" aria-label="Messages">
            {shown.length === 0 && <li className="adm-empty adm-muted">No messages match.</li>}
            {shown.map((m) => (
              <li key={m.id}>
                <button type="button" className={`adm-msg ${m.read ? '' : 'is-unread'} ${m.id === openId ? 'is-open' : ''}`} onClick={() => openMessage(m)}>
                  <span className="adm-msg__top">
                    <strong>{m.name}</strong>
                    <time dateTime={m.createdAt}>{when(m.createdAt)}</time>
                  </span>
                  <span className="adm-msg__email">{m.email}</span>
                  <span className="adm-msg__preview">{m.message}</span>
                </button>
              </li>
            ))}
          </ul>

          {open ? (
            <article className="adm-card adm-inbox__read" aria-label={`Message from ${open.name}`}>
              <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm adm-inbox__back" onClick={() => setOpenId(null)}>
                <FiArrowLeft aria-hidden="true" /> All messages
              </button>
              <header className="adm-read__head">
                <div>
                  <h2>{open.name}</h2>
                  <a href={`mailto:${open.email}`} className="adm-muted">
                    {open.email}
                  </a>
                  {open.phone && (
                    <div className="adm-muted">
                      <a href={`tel:${open.phone}`} className="adm-muted">
                        {open.phone}
                      </a>
                    </div>
                  )}
                </div>
                <time className="adm-muted" dateTime={open.createdAt}>
                  {new Date(open.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                </time>
              </header>
              <p className="adm-read__body">{open.message}</p>
              <div className="adm-row">
                <a className="adm-btn adm-btn--primary" href={`mailto:${open.email}?subject=${encodeURIComponent('Re: your message on my portfolio')}`}>
                  <FiCornerUpLeft aria-hidden="true" /> Reply by email
                </a>
                <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setRead(open, !open.read)}>
                  <FiMail aria-hidden="true" /> Mark as {open.read ? 'unread' : 'read'}
                </button>
                <button type="button" className="adm-btn adm-btn--ghost adm-btn--danger-text" onClick={() => setToDelete(open)}>
                  <FiTrash2 aria-hidden="true" /> Delete
                </button>
              </div>
            </article>
          ) : (
            <div className="adm-card adm-inbox__read adm-inbox__placeholder adm-muted">Select a message to read it.</div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this message?"
        message={toDelete ? `From ${toDelete.name} (${toDelete.email}). This can't be undone.` : ''}
        confirmLabel="Delete"
        danger
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
