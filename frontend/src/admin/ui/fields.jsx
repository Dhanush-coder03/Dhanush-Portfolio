// Form building blocks shared by every admin page.
import { useId, useState } from 'react';
import { FiPlus, FiTrash2, FiX } from 'react-icons/fi';

export function Field({ label, hint, error, children, full = false, htmlFor }) {
  return (
    <div className={`adm-field ${full ? 'adm-field--full' : ''} ${error ? 'has-error' : ''}`}>
      {label && (
        <label className="adm-label" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="adm-error" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="adm-hint">{hint}</p>
      )}
    </div>
  );
}

export function TextField({ label, hint, error, value, onChange, full, multiline = false, rows = 4, ...props }) {
  const id = useId();
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <Field label={label} hint={hint} error={error} full={full} htmlFor={id}>
      <Tag
        id={id}
        className="adm-input"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        rows={multiline ? rows : undefined}
        {...props}
      />
      {props.maxLength && multiline && (
        <span className="adm-count">
          {(value ?? '').length}/{props.maxLength}
        </span>
      )}
    </Field>
  );
}

export function Toggle({ label, hint, checked, onChange }) {
  const id = useId();
  return (
    <div className="adm-field adm-field--full">
      <label className="adm-toggle" htmlFor={id}>
        <input id={id} type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
        <span className="adm-toggle__track" aria-hidden="true" />
        <span>{label}</span>
      </label>
      {hint && <p className="adm-hint">{hint}</p>}
    </div>
  );
}

// Chips: type and press Enter (or comma) to add, × to remove
export function ListField({ label, hint, error, value = [], onChange, placeholder = 'Type and press Enter', max = 30, full }) {
  const id = useId();
  const [draft, setDraft] = useState('');
  const add = () => {
    const v = draft.trim().replace(/,$/, '');
    if (v && !value.includes(v) && value.length < max) onChange([...value, v]);
    setDraft('');
  };
  return (
    <Field label={label} hint={hint} error={error} full={full} htmlFor={id}>
      <div className="adm-chips">
        {value.map((item) => (
          <span key={item} className="adm-chip">
            {item}
            <button type="button" onClick={() => onChange(value.filter((v) => v !== item))} aria-label={`Remove ${item}`}>
              <FiX />
            </button>
          </span>
        ))}
        <input
          id={id}
          className="adm-chips__input"
          value={draft}
          placeholder={value.length ? '' : placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add();
            } else if (e.key === 'Backspace' && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={add}
        />
      </div>
    </Field>
  );
}

// Repeatable rows of small objects, e.g. About facts { label, value, sub }
export function Repeater({ label, hint, value = [], onChange, columns, max = 10, addLabel = 'Add row' }) {
  const blank = Object.fromEntries(columns.map((c) => [c.key, '']));
  const update = (i, key, v) => onChange(value.map((row, j) => (j === i ? { ...row, [key]: v } : row)));
  return (
    <div className="adm-field adm-field--full">
      <p className="adm-label">{label}</p>
      {hint && <p className="adm-hint adm-hint--top">{hint}</p>}
      <div className="adm-repeater">
        {value.map((row, i) => (
          <div className="adm-repeater__row" key={i}>
            {columns.map((c) => (
              <input
                key={c.key}
                className="adm-input"
                placeholder={c.label}
                aria-label={`${c.label} ${i + 1}`}
                value={row[c.key] ?? ''}
                maxLength={c.maxLength}
                onChange={(e) => update(i, c.key, e.target.value)}
              />
            ))}
            <button type="button" className="adm-iconbtn" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove row ${i + 1}`}>
              <FiTrash2 />
            </button>
          </div>
        ))}
        {value.length < max && (
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => onChange([...value, blank])}>
            <FiPlus aria-hidden="true" /> {addLabel}
          </button>
        )}
      </div>
    </div>
  );
}

export function FormSection({ title, description, children }) {
  return (
    <section className="adm-card adm-form-section">
      <header className="adm-form-section__head">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </header>
      <div className="adm-grid">{children}</div>
    </section>
  );
}
