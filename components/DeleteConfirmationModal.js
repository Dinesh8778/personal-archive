'use client';
import { useEffect } from 'react';
import { CloseIcon, DeleteIcon, DocIcon, FolderIcon } from './Icons';

export default function DeleteConfirmationModal({ target, busy, error, onConfirm, onClose }) {
  const name = target.key.split('/').pop() || target.key;

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-body"
        className="modal-card"
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-badge danger">
            <DeleteIcon size={20} />
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="icon-btn">
            <CloseIcon size={18} />
          </button>
        </div>

        <h2 id="delete-dialog-title" className="t-headline-md">
          Delete &ldquo;{name}&rdquo;?
        </h2>

        <div id="delete-dialog-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="path-chip">
            <span style={{ color: 'var(--ink-muted)', display: 'inline-flex', flexShrink: 0 }}>
              {target.folder ? <FolderIcon size={18} /> : <DocIcon size={18} />}
            </span>
            <span className="t-mono-sm">/{target.key}</span>
          </div>
          <p className="t-body-md modal-desc">
            {target.folder
              ? 'Deleting a folder permanently removes the folder and all files inside it from Backblaze B2 storage. This action cannot be undone.'
              : 'Deleting this file permanently removes it from Backblaze B2 storage. This action cannot be undone.'}
          </p>
          {error && (
            <p role="alert" className="t-body-sm" style={{ color: 'var(--error)', margin: 0 }}>
              {error}
            </p>
          )}
        </div>

        <footer className="modal-footer">
          <button type="button" onClick={onClose} className="btn">
            Cancel
          </button>
          <button type="button" disabled={busy} onClick={onConfirm} className="btn btn-danger">
            {busy ? 'Deleting...' : target.folder ? 'Delete folder' : 'Delete file'}
          </button>
        </footer>
      </div>
    </div>
  );
}
