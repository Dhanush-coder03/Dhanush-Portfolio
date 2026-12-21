// Image field: drag & drop / click to choose, instant preview, upload progress,
// replace / remove, alt text. Value is the image object the API stores:
// { url, publicId, alt, width, height, webpUrl } (empty object = no image).
import { useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { FiImage, FiRefreshCw, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { assetUrl, uploadWithProgress } from '../../services/api';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export default function ImageUploader({ label, hint, value, onChange, altRequired = true }) {
  const inputId = useId();
  const altId = useId();
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(null); // null | 0-100
  const [localPreview, setLocalPreview] = useState('');
  const image = value && value.url ? value : null;

  useEffect(() => () => localPreview && URL.revokeObjectURL(localPreview), [localPreview]);

  async function handleFile(file) {
    if (!file) return;
    if (!TYPES.includes(file.type)) return toast.error('Use a JPEG, PNG or WebP image (SVG is not allowed).');
    if (file.size > MAX_BYTES) return toast.error(`That image is ${(file.size / 1048576).toFixed(1)} MB. The limit is 5 MB.`);

    setLocalPreview(URL.createObjectURL(file));
    setProgress(0);
    const form = new FormData();
    form.append('alt', image?.alt ?? '');
    form.append('image', file);
    try {
      const saved = await uploadWithProgress('/admin/upload/image', form, setProgress);
      const { hasAlpha, ...img } = saved; // eslint-disable-line no-unused-vars
      onChange(img);
      toast.success(`Image uploaded (${img.width}×${img.height}). Remember to save.`);
    } catch (err) {
      if (err.status !== 401) toast.error(err.message); // 401: session dialog takes over
    } finally {
      setProgress(null);
      setLocalPreview('');
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const preview = localPreview || (image ? assetUrl(image.url) : '');
  const uploading = progress !== null;

  return (
    <div className="adm-field adm-field--full">
      <p className="adm-label">{label}</p>
      {hint && <p className="adm-hint adm-hint--top">{hint}</p>}

      <div
        className={`adm-upload ${dragging ? 'is-dragging' : ''} ${preview ? 'has-image' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        {preview ? (
          <div className="adm-upload__preview">
            <img src={preview} alt={image?.alt || 'Preview'} />
          </div>
        ) : (
          <label htmlFor={inputId} className="adm-upload__empty">
            <FiUploadCloud aria-hidden="true" />
            <strong>Drag & drop an image, or click to choose</strong>
            <span>JPEG, PNG or WebP · max 5 MB · resized to 1600px wide</span>
          </label>
        )}

        {uploading && (
          <div className="adm-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
            <span style={{ width: `${progress}%` }} />
            <em>{progress < 100 ? `Uploading ${progress}%` : 'Processing…'}</em>
          </div>
        )}

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={TYPES.join(',')}
          className="adm-visually-hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
          disabled={uploading}
        />
      </div>

      {image && !uploading && (
        <div className="adm-upload__bar">
          <span className="adm-muted">
            <FiImage aria-hidden="true" /> {image.width && image.height ? `${image.width}×${image.height}` : 'Image set'}
          </span>
          <label htmlFor={inputId} className="adm-btn adm-btn--ghost adm-btn--sm" role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}>
            <FiRefreshCw aria-hidden="true" /> Replace
          </label>
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm adm-btn--danger-text" onClick={() => onChange({})}>
            <FiTrash2 aria-hidden="true" /> Remove
          </button>
        </div>
      )}

      {image && (
        <div className="adm-upload__alt">
          <label className="adm-label adm-label--sm" htmlFor={altId}>
            Alt text {altRequired && <span className="adm-muted">(describes the image for screen readers)</span>}
          </label>
          <input
            id={altId}
            className="adm-input"
            value={image.alt ?? ''}
            maxLength={200}
            placeholder="e.g. Portrait of Your Name smiling"
            onChange={(e) => onChange({ ...image, alt: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}
