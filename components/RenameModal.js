'use client';
import { useEffect, useState } from 'react';
import { CloseIcon, ErrorIcon } from './Icons';

export default function RenameModal({ target, busy, error, onSubmit, onClose }) {
  const currentName = target.key.split('/').pop() || '';
  const [name, setName] = useState(currentName);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const shownError = localError || error;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setLocalError('Please enter a name.');
      return;
    }
    if (trimmed === currentName) {
      onClose();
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
        aria-labelledby="rename-dialog-title"
        className="modal-card"
        onClick={e => e.stopPropagation()}
      >
        <header className="modal-header">
          <div className="modal-title-group">
            <h2 id="rename-dialog-title" className="t-headline-md">Rename item</h2>
            <p className="t-body-sm modal-desc">
              Current name: <span className="t-mono-sm" style={{ color: 'var(--ink)' }}>{currentName}</span>
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="icon-btn">
            <CloseIcon size={18} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="field-group">
            <span className="t-label-md">New name</span>
            <input
              type="text"
              value={name}
              onChange={e => {
                setName(e.target.value);
                if (localError) setLocalError('');
              }}
              autoFocus
              aria-invalid={shownError ? 'true' : undefined}
              className={`text-input ${shownError ? 'invalid' : ''}`}
            />
            {shownError && (
              <span role="alert" className="t-body-sm field-error">
                <ErrorIcon size={16} />
                <span>{shownError}</span>
              </span>
            )}
          </label>

          <footer className="modal-footer">
            <button type="button" onClick={onClose} className="btn">
              Cancel
            </button>
            <button type="submit" disabled={busy} className="btn btn-primary">
              {busy ? 'Saving...' : 'Save'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
