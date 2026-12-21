// Renders one configured field (see resourceConfig.js), including nested
// "sublist" fields such as the skills inside a genre or episodes in a season.
import { useId } from 'react';
import { FiArrowDown, FiArrowUp, FiPlus, FiTrash2 } from 'react-icons/fi';
import { Field, ListField, TextField, Toggle } from './fields';
import { blankFor } from '../form';

function SelectField({ field, value, onChange, error }) {
  const id = useId();
  return (
    <Field label={field.label} hint={field.hint} error={error} full={field.full} htmlFor={id}>
      <div className="adm-select">
        {field.swatch && <span className={`adm-swatch adm-swatch--${value}`} aria-hidden="true" />}
        <select id={id} className="adm-input" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)}>
          {field.options.map((o) => (
            <option key={o} value={o}>
              {field.optionLabel ? field.optionLabel(o) : o.charAt(0).toUpperCase() + o.slice(1)}
            </option>
          ))}
        </select>
      </div>
    </Field>
  );
}

function SubList({ field, value, onChange, errors, path }) {
  const update = (i, row) => onChange(value.map((r, j) => (j === i ? row : r)));
  const move = (i, d) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="adm-field adm-field--full">
      <p className="adm-label">
        {field.label} <span className="adm-muted">({value.length})</span>
      </p>
      <div className="adm-sublist">
        {value.map((row, i) => (
          <fieldset className="adm-subitem" key={i}>
            <legend className="adm-subitem__head">
              <span>
                {i + 1}. {field.summary?.(row) || `New ${field.itemLabel}`}
              </span>
            </legend>
            <div className="adm-subitem__tools">
              <button type="button" className="adm-iconbtn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${field.itemLabel} ${i + 1} up`}>
                <FiArrowUp />
              </button>
              <button type="button" className="adm-iconbtn" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label={`Move ${field.itemLabel} ${i + 1} down`}>
                <FiArrowDown />
              </button>
              <button type="button" className="adm-iconbtn adm-btn--danger-text" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove ${field.itemLabel} ${i + 1}`}>
                <FiTrash2 />
              </button>
            </div>
            <div className="adm-grid">
              {field.fields.map((sub) => (
                <FieldRenderer
                  key={sub.key}
                  field={sub}
                  value={row[sub.key]}
                  onChange={(v) => update(i, { ...row, [sub.key]: v })}
                  errors={errors}
                  path={`${path}.${i}.`}
                />
              ))}
            </div>
          </fieldset>
        ))}
        <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => onChange([...value, blankFor(field.fields)])}>
          <FiPlus aria-hidden="true" /> Add {field.itemLabel}
        </button>
      </div>
    </div>
  );
}

export default function FieldRenderer({ field, value, onChange, errors = {}, path = '' }) {
  const key = path + field.key;
  const error = errors[key];
  const common = { label: field.label, hint: field.hint, error, full: field.full };

  switch (field.type) {
    case 'textarea':
      return <TextField {...common} multiline rows={3} value={value} onChange={onChange} maxLength={field.maxLength} placeholder={field.placeholder} />;
    case 'lines':
      return <TextField {...common} multiline rows={4} value={value} onChange={onChange} placeholder={field.placeholder} />;
    case 'number':
      return <TextField {...common} type="number" inputMode="numeric" value={value} onChange={onChange} min={field.min} max={field.max} placeholder={field.placeholder} />;
    case 'url':
      return <TextField {...common} type="url" value={value} onChange={onChange} placeholder={field.placeholder ?? 'https://…'} maxLength={500} />;
    case 'list':
      return <ListField {...common} value={value} onChange={onChange} />;
    case 'toggle':
      return <Toggle label={field.label} hint={field.hint} checked={value} onChange={onChange} />;
    case 'select':
      return <SelectField field={field} value={value} onChange={onChange} error={error} />;
    case 'sublist':
      return <SubList field={field} value={value} onChange={onChange} errors={errors} path={key} />;
    default:
      return <TextField {...common} value={value} onChange={onChange} maxLength={field.maxLength} placeholder={field.placeholder} required={field.required} />;
  }
}
