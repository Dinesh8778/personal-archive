'use client';
import { fmtBytes, fmtDate, joinKey } from '@/lib/format';
import { viewKind } from '@/lib/viewKind';
import FileIcon, { FolderBadge, HighlightText, splitSearchPath } from './FileIcon';
import { DownloadIcon, LinkIcon } from './Icons';

export default function FileCardList({
  space,
  path,
  q,
  folders,
  files,
  authed,
  onOpenFolder,
  onView,
  onCopyLink,
  onRename,
  onToggleVisibility,
  onDelete,
}) {
  if (!folders.length && !files.length) return null;

  const flipLabel = space === 'public' ? 'Make private' : 'Make public';

  return (
    <div className="mobile-list">
      {folders.map(f => {
        const folderKey = joinKey(space, path, f);
        return (
          <div key={'md-' + f} className="mobile-card">
            <div className="mobile-card-top">
              <a onClick={() => onOpenFolder(f)} className="mobile-card-main">
                <FolderBadge size="lg" />
                <div className="mobile-card-text">
                  <span className="t-body-md mobile-card-title" style={{ fontWeight: 500 }}>{f}</span>
                  <span className="t-mono-sm mobile-card-meta">Folder · —</span>
                </div>
              </a>
              <button
                type="button"
                onClick={() => onOpenFolder(f)}
                className="mobile-act-btn primary-act"
                style={{ flexShrink: 0 }}
              >
                Open
              </button>
            </div>

            {authed && (
              <div className="mobile-card-acts">
                <button type="button" onClick={() => onRename(folderKey, true)} className="mobile-act-btn">
                  Rename
                </button>
                <button type="button" onClick={() => onToggleVisibility(folderKey, true)} className="mobile-act-btn">
                  {flipLabel}
                </button>
                <button type="button" onClick={() => onDelete(folderKey, true)} className="mobile-act-btn danger-act">
                  Delete
                </button>
              </div>
            )}
          </div>
        );
      })}

      {files.map(f => {
        const { displayName, parentPath } = q
          ? splitSearchPath(f.name, space)
          : { displayName: f.name, parentPath: null };
        const previewable = !!viewKind(displayName);

        return (
          <div key={'mf-' + f.key} className="mobile-card">
            <a
              href={previewable ? `/f/${encodeURI(f.key)}?inline` : `/f/${encodeURI(f.key)}`}
              onClick={e => {
                if (previewable) {
                  e.preventDefault();
                  onView({ ...f, name: displayName });
                }
              }}
              className="mobile-card-main"
            >
              <FileIcon name={displayName} size="lg" />
              <div className="mobile-card-text">
                <span className="t-body-md mobile-card-title">
                  <HighlightText text={displayName} query={q} />
                </span>
                <span className="t-mono-sm mobile-card-meta">
                  {fmtBytes(f.size)} · {fmtDate(f.date)}
                  {parentPath ? ` · ${parentPath}` : ''}
                </span>
              </div>
            </a>

            <div className="mobile-card-acts">
              <a href={`/f/${encodeURI(f.key)}`} className="mobile-act-btn primary-act">
                <DownloadIcon size={15} />
                <span>Download</span>
              </a>
              <button type="button" onClick={() => onCopyLink(f.key)} className="mobile-act-btn">
                <LinkIcon size={15} />
                <span>{space === 'private' ? '24h link' : 'Copy link'}</span>
              </button>
              {authed && (
                <>
                  <button type="button" onClick={() => onRename(f.key, false)} className="mobile-act-btn">
                    Rename
                  </button>
                  <button type="button" onClick={() => onToggleVisibility(f.key, false)} className="mobile-act-btn">
                    {flipLabel}
                  </button>
                  <button type="button" onClick={() => onDelete(f.key, false)} className="mobile-act-btn danger-act">
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
