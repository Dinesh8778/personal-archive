'use client';
import { useEffect, useState } from 'react';
import { joinKey } from '@/lib/format';
import { CloseIcon, ErrorIcon } from './Icons';

export default function CreateFolderModal({ space, path, busy, error, onSubmit, onClose }) {
  const [name, setName] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const dest = `/${joinKey(space, path)}`;
  const shownError = localError || error;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setLocalError('Please enter a folder name.');
      return;
    }
    setLocalError('');
    onSubmit(trimmed);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-folder-title"
        aria-describedby="create-folder-desc"
        className="modal-card"
        onClick={e => e.stopPropagation()}
      >
        <header className="modal-header">
          <div className="modal-title-group">
            <h2 id="create-folder-title" className="t-headline-md">New folder</h2>
            <p id="create-folder-desc" className="t-body-sm modal-desc">
              Create a folder inside <span className="t-mono-sm" style={{ color: 'var(--ink)' }}>{dest}</span>.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="icon-btn">
            <CloseIcon size={18} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="field-group">
            <span className="t-label-md">Folder name</span>
            <input
              type="text"
              value={name}
              onChange={e => {
                setName(e.target.value);
                if (localError) setLocalError('');
              }}
              placeholder="Enter folder name"
              autoFocus
              aria-invalid={shownError ? 'true' : undefined}
              className={`text-input ${shownError ? 'invalid' : ''}`}
            />
            {shownError ? (
              <span role="alert" className="t-body-sm field-error">
                <ErrorIcon size={16} />
                <span>{shownError}</span>
              </span>
            ) : (
              <span className="t-body-sm" style={{ color: 'var(--ink-muted)' }}>
                Avoid forward slashes or leading dots.
              </span>
            )}
          </label>

          <footer className="modal-footer">
            <button type="button" onClick={onClose} className="btn">
              Cancel
            </button>
            <button type="submit" disabled={busy} className="btn btn-primary">
              {busy ? 'Creating...' : 'Create'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
