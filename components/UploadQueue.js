'use client';
import { fmtBytes } from '@/lib/format';
import FileIcon from './FileIcon';
import { CheckCircleIcon, ErrorIcon } from './Icons';

export function UploadQueueList({ items, onRetry }) {
  return (
    <ul className="upload-queue-list">
      {items.map(item => {
        if (item.status === 'uploading') {
          return (
            <li key={item.id} className="uq-row">
              <div className="uq-row-top">
                <div className="uq-file">
                  <FileIcon name={item.name} />
                  <div className="uq-info">
                    <span className="t-body-md uq-name">{item.name}</span>
                    <span className="t-mono-sm uq-sub">
                      {fmtBytes(item.loaded)} of {fmtBytes(item.size)} · Uploading
                    </span>
                  </div>
                </div>
                <span className="t-mono-md uq-pct">{item.pct}%</span>
              </div>
              <div className="uq-bar" role="progressbar" aria-valuenow={item.pct} aria-valuemin={0} aria-valuemax={100}>
                <div className="uq-bar-fill" style={{ width: `${item.pct}%` }} />
              </div>
            </li>
          );
        }

        if (item.status === 'done') {
          return (
            <li key={item.id} className="uq-row">
              <div className="uq-row-top">
                <div className="uq-file">
                  <FileIcon name={item.name} />
                  <div className="uq-info">
                    <span className="t-body-md uq-name">{item.name}</span>
                    <span className="t-mono-sm uq-sub ok">
                      {fmtBytes(item.size)} · Uploaded
                    </span>
                  </div>
                </div>
                <span className="status-pill-ok t-label-md">
                  <CheckCircleIcon size={16} />
                  <span>Complete</span>
                </span>
              </div>
            </li>
          );
        }

        return (
          <li key={item.id} className="uq-row failed">
            <div className="uq-row-top">
              <div className="uq-file">
                <span
                  className="file-badge"
                  style={{ background: 'var(--error-container)', color: 'var(--error)' }}
                  aria-hidden="true"
                >
                  <ErrorIcon size={18} />
                </span>
                <div className="uq-info">
                  <span className="t-body-md uq-name">{item.name}</span>
                  <span className="t-body-sm uq-sub err">{item.error || 'Upload failed.'}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRetry(item.id)}
                className="btn btn-sm"
                style={{ flexShrink: 0 }}
              >
                Retry
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function UploadQueue({ items, onRetry, onDismiss }) {
  if (!items.length) return null;

  const uploading = items.filter(i => i.status === 'uploading').length;
  const done = items.filter(i => i.status === 'done').length;
  const failed = items.filter(i => i.status === 'error').length;

  return (
    <section className="upload-queue-card" aria-label="Upload queue">
      <header className="upload-queue-header">
        <span className="t-label-md">
          Upload queue · {items.length} {items.length === 1 ? 'file' : 'files'}
        </span>
        <div className="upload-queue-meta">
          <span className="t-mono-sm" style={{ color: 'var(--ink-muted)' }}>
            {uploading} uploading · {done} complete · {failed} failed
          </span>
          {uploading === 0 && (
            <button type="button" onClick={onDismiss} className="btn btn-sm">
              Dismiss
            </button>
          )}
        </div>
      </header>
      <UploadQueueList items={items} onRetry={onRetry} />
    </section>
  );
}
