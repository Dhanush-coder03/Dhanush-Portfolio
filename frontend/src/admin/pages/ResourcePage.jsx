// One page serves every list resource (projects, experience, … episodes):
// search, show/hide toggle, drag-to-reorder, add/edit drawer, delete confirm.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router';
import { toast } from 'sonner';
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FiEdit2, FiEye, FiEyeOff, FiMenu, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import { api } from '../../services/api';
import { resourceByKey } from '../resources';
import { RESOURCE_CONFIG } from '../resourceConfig';
import { blankFor, sameValue, toForm, toPayload, validateForm } from '../form';
import FieldRenderer from '../ui/FieldRenderer';
import Drawer from '../ui/Drawer';
import ConfirmDialog from '../ui/ConfirmDialog';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';

function Row({ item, config, canDrag, onEdit, onDelete, onToggle, index }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id, disabled: !canDrag });
  const title = config.title(item) || '(untitled)';
  return (
    <li
      ref={setNodeRef}
      className={`adm-item ${item.visible ? '' : 'is-hidden'} ${isDragging ? 'is-dragging' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="adm-item__handle"
        aria-label={`Reorder ${title}. Press space, then arrow keys to move.`}
        disabled={!canDrag}
        {...attributes}
        {...listeners}
      >
        <FiMenu />
      </button>
      <span className="adm-item__pos" aria-hidden="true">
        {index + 1}
      </span>
      {config.tone && <span className={`adm-swatch adm-swatch--${config.tone(item)}`} aria-hidden="true" />}
      <button type="button" className="adm-item__main" onClick={() => onEdit(item)}>
        <strong>{title}</strong>
        <span>{config.subtitle(item)}</span>
      </button>
      {!item.visible && <span className="adm-pill">Hidden</span>}
      <div className="adm-item__actions">
        <button
          type="button"
          className="adm-iconbtn"
          onClick={() => onToggle(item)}
          aria-pressed={item.visible}
          aria-label={item.visible ? `Hide ${title} from the site` : `Show ${title} on the site`}
          title={item.visible ? 'Visible on the site (click to hide)' : 'Hidden (click to show)'}
        >
          {item.visible ? <FiEye /> : <FiEyeOff />}
        </button>
        <button type="button" className="adm-iconbtn" onClick={() => onEdit(item)} aria-label={`Edit ${title}`} title="Edit">
          <FiEdit2 />
        </button>
        <button type="button" className="adm-iconbtn adm-btn--danger-text" onClick={() => onDelete(item)} aria-label={`Delete ${title}`} title="Delete">
          <FiTrash2 />
        </button>
      </div>
    </li>
  );
}

export default function ResourcePage({ resourceKey }) {
  const meta = resourceByKey[resourceKey];
  const config = RESOURCE_CONFIG[resourceKey];
  const { refreshStats } = useOutletContext();

  const [items, setItems] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // { id|null, initial }
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoadError('');
    api(`/admin/${resourceKey}`)
      .then(setItems)
      .catch((err) => setLoadError(err.message));
  }, [resourceKey]);
  useEffect(load, [load]);

  const dirty = Boolean(editing && form && !sameValue(form, editing.initial));
  const leaveDialog = useUnsavedChanges(dirty);

  const filtered = useMemo(() => {
    if (!items) return [];
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((x) => `${config.title(x)} ${config.subtitle(x)}`.toLowerCase().includes(q));
  }, [items, query, config]);
  const canDrag = !query.trim() && (items?.length ?? 0) > 1;

  // ------------------------------------------------------------------ editor
  const openNew = () => {
    const initial = blankFor(config.fields);
    setEditing({ id: null, initial });
    setForm(initial);
    setErrors({});
  };
  const openEdit = (item) => {
    const initial = toForm(config.fields, item);
    setEditing({ id: item.id, initial });
    setForm(initial);
    setErrors({});
  };
  const forceClose = () => {
    setEditing(null);
    setForm(null);
    setConfirmClose(false);
  };
  const requestClose = () => (dirty ? setConfirmClose(true) : forceClose());

  const save = async () => {
    const found = validateForm(config.fields, form);
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error('Please fix the highlighted fields.');
      return;
    }
    const isNew = !editing.id;
    const body = toPayload(config.fields, form);
    Object.assign(body, config.auto?.(body, isNew, items) ?? {});
    setSaving(true);
    try {
      const saved = await api(isNew ? `/admin/${resourceKey}` : `/admin/${resourceKey}/${editing.id}`, { method: isNew ? 'POST' : 'PUT', body });
      setItems((list) => (isNew ? [...list, saved] : list.map((x) => (x.id === saved.id ? saved : x))));
      toast.success(isNew ? `Added “${config.title(saved)}”` : 'Saved. Changes are live on the site.');
      forceClose();
      refreshStats();
    } catch (err) {
      if (err.details) setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
      if (err.status !== 401) toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Ctrl/Cmd+S inside the drawer
  useEffect(() => {
    if (!editing) return undefined;
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!saving) save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // ------------------------------------------------------------------ list actions
  const toggleVisible = async (item) => {
    const next = !item.visible;
    setItems((list) => list.map((x) => (x.id === item.id ? { ...x, visible: next } : x))); // optimistic
    try {
      await api(`/admin/${resourceKey}/${item.id}`, { method: 'PUT', body: { visible: next } });
      toast.success(next ? 'Now visible on the site' : 'Hidden from the site');
      refreshStats();
    } catch (err) {
      setItems((list) => list.map((x) => (x.id === item.id ? { ...x, visible: item.visible } : x)));
      if (err.status !== 401) toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api(`/admin/${resourceKey}/${toDelete.id}`, { method: 'DELETE' });
      setItems((list) => list.filter((x) => x.id !== toDelete.id));
      toast.success(`Deleted “${config.title(toDelete)}”`);
      setToDelete(null);
      refreshStats();
    } catch (err) {
      if (err.status !== 401) toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = async ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const before = items;
    const next = arrayMove(items, items.findIndex((x) => x.id === active.id), items.findIndex((x) => x.id === over.id));
    setItems(next);
    try {
      const saved = await api(`/admin/${resourceKey}/reorder`, { method: 'PATCH', body: { ids: next.map((x) => x.id) } });
      setItems(saved);
      toast.success('New order saved', { id: 'reorder' });
    } catch (err) {
      setItems(before);
      if (err.status !== 401) toast.error(`Couldn't save the order: ${err.message}`);
    }
  };

  // ------------------------------------------------------------------ render
  if (loadError) {
    return (
      <div className="adm-card adm-empty">
        <h2>Couldn&apos;t load {meta.label.toLowerCase()}</h2>
        <p className="adm-muted">{loadError}</p>
        <button type="button" className="adm-btn adm-btn--primary" onClick={load}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="adm-stack">
      <div className="adm-toolbar">
        <p className="adm-muted adm-toolbar__intro">{config.intro}</p>
        <div className="adm-search">
          <FiSearch aria-hidden="true" />
          <input
            className="adm-input"
            type="search"
            placeholder={`Search ${meta.label.toLowerCase()}`}
            aria-label={`Search ${meta.label.toLowerCase()}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button type="button" className="adm-btn adm-btn--primary" onClick={openNew}>
          <FiPlus aria-hidden="true" /> Add {meta.singular}
        </button>
      </div>

      {!items ? (
        <div className="adm-center adm-center--inline">
          <span className="adm-spinner" aria-label="Loading" />
        </div>
      ) : items.length === 0 ? (
        <div className="adm-card adm-empty">
          <h2>No {meta.label.toLowerCase()} yet</h2>
          <p className="adm-muted">The “{meta.section}” section stays hidden on the site until you add one.</p>
          <button type="button" className="adm-btn adm-btn--primary" onClick={openNew}>
            <FiPlus aria-hidden="true" /> Add {meta.singular}
          </button>
        </div>
      ) : (
        <section className="adm-card adm-card--flush">
          <p className="adm-list-hint adm-muted">
            {query.trim()
              ? `${filtered.length} of ${items.length} shown. Clear the search to reorder.`
              : `${items.length} item${items.length > 1 ? 's' : ''} · drag the handle to change the order on the site`}
          </p>
          {filtered.length === 0 ? (
            <p className="adm-empty adm-muted">Nothing matches “{query}”.</p>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={filtered.map((x) => x.id)} strategy={verticalListSortingStrategy}>
                <ul className="adm-list">
                  {filtered.map((item, i) => (
                    <Row
                      key={item.id}
                      item={item}
                      index={i}
                      config={config}
                      canDrag={canDrag}
                      onEdit={openEdit}
                      onDelete={setToDelete}
                      onToggle={toggleVisible}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}
        </section>
      )}

      <Drawer
        open={Boolean(editing)}
        title={editing?.id ? `Edit ${meta.singular}` : `Add ${meta.singular}`}
        onRequestClose={requestClose}
        onSubmit={save}
        footer={
          <>
            {dirty && <span className="adm-muted adm-drawer__dirty">Unsaved changes</span>}
            <button type="button" className="adm-btn adm-btn--ghost" onClick={requestClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="adm-btn adm-btn--primary" disabled={saving}>
              {saving ? 'Saving…' : editing?.id ? 'Save changes' : `Add ${meta.singular}`}
            </button>
          </>
        }
      >
        {form && (
          <div className="adm-grid">
            {config.fields.map((f) => (
              <FieldRenderer key={f.key} field={f} value={form[f.key]} errors={errors} onChange={(v) => {
                setForm((cur) => ({ ...cur, [f.key]: v }));
                if (errors[f.key]) setErrors((e) => ({ ...e, [f.key]: undefined }));
              }} />
            ))}
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={confirmClose}
        title="Discard unsaved changes?"
        message="Your edits in this form haven't been saved."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        danger
        onConfirm={forceClose}
        onCancel={() => setConfirmClose(false)}
      />
      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete “${toDelete ? config.title(toDelete) : ''}”?`}
        message="It will be removed from the site straight away. This can't be undone."
        confirmLabel="Delete"
        danger
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
      {leaveDialog}
    </div>
  );
}
