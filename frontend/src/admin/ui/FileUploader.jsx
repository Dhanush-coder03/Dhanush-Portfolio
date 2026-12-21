// PDF field (resume): choose / drop a PDF, progress, view, replace, remove.
// Value is the stored file URL string ('' = none).
import { useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { FiExternalLink, FiFileText, FiRefreshCw, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { assetUrl, uploadWithProgress } from '../../services/api';

const MAX_BYTES = 5 * 1024 * 1024;

export default function FileUploader({ label, hint, value, onChange }) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');

  async function handleFile(file) {
    if (!file) return;
    if (file.type !== 'application/pdf') return toast.error('Please choose a PDF file.');
    if (file.size > MAX_BYTES) return toast.error(`That PDF is ${(file.size / 1048576).toFixed(1)} MB. The limit is 5 MB.`);
    setProgress(0);
    const form = new FormData();
    form.append('file', file);
    try {
      const saved = await uploadWithProgress('/admin/upload/file', form, setProgress);
      setFileName(file.name);
      onChange(saved.url);
      toast.success('PDF uploaded. Remember to save.');
    } catch (err) {
      if (err.status !== 401) toast.error(err.message); // 401: session dialog takes over
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  const uploading = progress !== null;

  return (
    <div className="adm-field adm-field--full">
      <p className="adm-label">{label}</p>
      {hint && <p className="adm-hint adm-hint--top">{hint}</p>}

      {value && !uploading ? (
        <div className="adm-file">
          <FiFileText className="adm-file__icon" aria-hidden="true" />
          <div className="adm-file__info">
            <strong>{fileName || 'Resume PDF'}</strong>
            <a href={assetUrl(value)} target="_blank" rel="noopener noreferrer">
              Open <FiExternalLink aria-hidden="true" />
            </a>
          </div>
          <label htmlFor={inputId} className="adm-btn adm-btn--ghost adm-btn--sm" role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}>
            <FiRefreshCw aria-hidden="true" /> Replace
          </label>
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm adm-btn--danger-text" onClick={() => onChange('')}>
            <FiTrash2 aria-hidden="true" /> Remove
          </button>
        </div>
      ) : (
        <div
          className={`adm-upload adm-upload--slim ${dragging ? 'is-dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
        >
          {uploading ? (
            <div className="adm-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
              <span style={{ width: `${progress}%` }} />
              <em>{progress < 100 ? `Uploading ${progress}%` : 'Saving…'}</em>
            </div>
          ) : (
            <label htmlFor={inputId} className="adm-upload__empty">
              <FiUploadCloud aria-hidden="true" />
              <strong>Drag & drop your resume PDF, or click to choose</strong>
              <span>PDF only · max 5 MB</span>
            </label>
          )}
        </div>
      )}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="application/pdf"
        className="adm-visually-hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
        disabled={uploading}
      />
    </div>
  );
}
