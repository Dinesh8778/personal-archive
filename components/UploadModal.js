'use client';
import { useEffect, useRef, useState } from 'react';
import { joinKey } from '@/lib/format';
import { CloseIcon, CloudUploadIcon } from './Icons';
import { UploadQueueList } from './UploadQueue';

export default function UploadModal({
  space,
  path,
  items,
  onFilesSelected,
  onRetry,
  onClearDone,
  onClose,
}) {
  const [hot, setHot] = useState(false);
  const inputRef = useRef(null);
  const dest = `/${joinKey(space, path)}`;

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const hasDone = items.some(i => i.status === 'done');

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-modal-title"
        className="modal-card wide"
        onClick={e => e.stopPropagation()}
      >
        <header className="modal-header">
          <div className="modal-title-group">
            <h2 id="upload-modal-title" className="t-headline-md">Upload files</h2>
            <p className="t-body-sm modal-desc">
              Destination: <span className="t-mono-sm" style={{ color: 'var(--ink)' }}>{dest}</span>
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="icon-btn">
            <CloseIcon size={18} />
          </button>
        </header>

        <div
          className={`upload-modal-drop ${hot ? 'hot' : ''}`}
          onDragOver={e => {
            e.preventDefault();
            e.stopPropagation();
            setHot(true);
          }}
          onDragLeave={e => {
            e.stopPropagation();
            setHot(false);
          }}
          onDrop={e => {
            e.preventDefault();
            e.stopPropagation();
            setHot(false);
            if (e.dataTransfer.files?.length) {
              onFilesSelected([...e.dataTransfer.files]);
            }
          }}
        >
          <span style={{ color: 'var(--accent)', display: 'inline-flex' }}>
            <CloudUploadIcon size={24} />
          </span>
          <span className="t-label-lg">Drag and drop files here</span>
          <span className="t-body-sm" style={{ color: 'var(--ink-muted)' }}>
            Files are uploaded directly to Backblaze B2 object storage.
          </span>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="btn btn-sm"
            style={{ marginTop: 4 }}
          >
            Browse files
          </button>
          <input
            ref={inputRef}
            type="file"
            multiple
            hidden
            onChange={e => {
              if (e.target.files?.length) {
                onFilesSelected([...e.target.files]);
                e.target.value = '';
              }
            }}
          />
        </div>

        {items.length > 0 && (
          <div
            style={{
              border: '1px solid var(--border)',
              borderRadius: 'var(--r-xl)',
              overflow: 'hidden',
              maxHeight: 260,
              overflowY: 'auto',
            }}
          >
            <UploadQueueList items={items} onRetry={onRetry} />
          </div>
        )}

        <footer className="modal-footer">
          {hasDone && (
            <button type="button" onClick={onClearDone} className="btn">
              Clear completed
            </button>
          )}
          <button type="button" onClick={onClose} className="btn">
            Close
          </button>
        </footer>
      </div>
    </div>
  );
}
