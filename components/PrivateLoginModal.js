'use client';
import { useEffect, useState } from 'react';
import { CloseIcon, ErrorIcon, EyeIcon, EyeOffIcon, LockIcon, LockOpenIcon } from './Icons';

export default function PrivateLoginModal({ error, busy, onSubmit, onClose }) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(password);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-dialog-title"
        aria-describedby="auth-dialog-desc"
        className="modal-card"
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-badge">
            <LockIcon size={20} />
          </div>
          <button type="button" onClick={onClose} aria-label="Close authentication dialog" className="icon-btn">
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="modal-title-group">
          <h2 id="auth-dialog-title" className="t-headline-md">Private archive</h2>
          <p id="auth-dialog-desc" className="t-body-sm modal-desc">
            Enter your password to access your private files.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="field-group">
            <label htmlFor="archive-password" className="t-label-md">Password</label>
            <div className="input-wrap">
              <input
                id="archive-password"
                name="p"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                autoFocus
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? 'auth-error-msg' : undefined}
                className={`text-input with-end-btn ${error ? 'invalid' : ''}`}
              />
              <button
                type="button"
                onClick={() => setShow(v => !v)}
                aria-label={show ? 'Hide password' : 'Show password'}
                className="input-end-btn"
              >
                {show ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>
            {error && (
              <span id="auth-error-msg" role="alert" className="t-body-sm field-error">
                <ErrorIcon size={16} />
                <span>{error}</span>
              </span>
            )}
          </div>

          <footer className="modal-footer">
            <button type="button" onClick={onClose} className="btn">
              Back to public
            </button>
            <button type="submit" disabled={busy} className="btn btn-primary">
              <LockOpenIcon size={18} />
              <span>{busy ? 'Unlocking...' : 'Unlock'}</span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
