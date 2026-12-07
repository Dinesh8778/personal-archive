'use client';
import { fmtBytes, fmtDate } from '@/lib/format';
import { viewKind } from '@/lib/viewKind';
import ContextMenu from './ContextMenu';
import FileIcon, { FolderBadge, HighlightText, splitSearchPath } from './FileIcon';
import { DownloadIcon, LinkIcon } from './Icons';

export function FolderRow({
  name,
  folderKey,
  space,
  authed,
  isHot,
  hasDrag,
  onOpen,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
  onRename,
  onToggleVisibility,
  onDelete,
}) {
  return (
    <tr
      className={isHot ? 'row-drop-hot' : undefined}
      draggable={authed}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={e => {
        if (hasDrag) {
          e.preventDefault();
          onDragOver();
        }
      }}
      onDragLeave={onDragLeave}
      onDrop={e => {
        if (hasDrag) {
          e.preventDefault();
          onDrop();
        }
      }}
      style={{ cursor: 'pointer' }}
      onClick={onOpen}
    >
      <td>
        <div className="row-name-cell">
          <FolderBadge hot={isHot} />
          <div className="row-name-text">
            <span className="t-body-md row-title folder">
              {name}
              {isHot && <span className="t-mono-sm row-drop-hint">Drop to move here</span>}
            </span>
          </div>
        </div>
      </td>
      <td>
        <span className="t-mono-md" style={{ color: 'var(--ink-muted)' }}>—</span>
      </td>
      <td>
        <span className="t-mono-sm" style={{ color: 'var(--ink-muted)' }}>—</span>
      </td>
      <td className="row-acts-cell">
        {isHot ? (
          <span className="t-label-md" style={{ color: 'var(--primary)' }}>Move target</span>
        ) : (
          <div className="row-acts-group" onClick={e => e.stopPropagation()}>
            <button type="button" onClick={onOpen} className="folder-open-btn">
              Open
            </button>
            {authed && (
              <ContextMenu
                space={space}
                label={name}
                onRename={() => onRename(folderKey, true)}
                onToggleVisibility={() => onToggleVisibility(folderKey, true)}
                onDelete={() => onDelete(folderKey, true)}
              />
            )}
          </div>
        )}
      </td>
    </tr>
  );
}

export function FileRow({
  file,
  space,
  q,
  authed,
  onView,
  onCopyLink,
  onDragStart,
  onDragEnd,
  onRename,
  onToggleVisibility,
  onDelete,
}) {
  const { displayName, parentPath } = q
    ? splitSearchPath(file.name, space)
    : { displayName: file.name, parentPath: null };
  const previewable = !!viewKind(displayName);

  return (
    <tr
      draggable={authed}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <td>
        <a
          href={previewable ? `/f/${encodeURI(file.key)}?inline` : `/f/${encodeURI(file.key)}`}
          onClick={e => {
            if (previewable) {
              e.preventDefault();
              onView({ ...file, name: displayName });
            }
          }}
          className="row-name-cell"
        >
          <FileIcon name={displayName} />
          <div className="row-name-text">
            <span className="t-body-md row-title">
              <HighlightText text={displayName} query={q} />
            </span>
            {parentPath && <span className="t-mono-sm row-path">{parentPath}</span>}
          </div>
        </a>
      </td>
      <td>
        <span className="t-mono-md" style={{ color: 'var(--ink-muted)' }}>
          {fmtBytes(file.size)}
        </span>
      </td>
      <td>
        <span className="t-mono-sm" style={{ color: 'var(--ink-muted)' }}>
          {fmtDate(file.date)}
        </span>
      </td>
      <td className="row-acts-cell">
        <div className="row-acts-group fade-actions">
          <a
            href={`/f/${encodeURI(file.key)}`}
            aria-label={`Download ${displayName}`}
            title="Download"
            className="icon-btn"
          >
            <DownloadIcon size={18} />
          </a>
          <button
            type="button"
            onClick={() => onCopyLink(file.key)}
            aria-label={space === 'private' ? `Copy 24h private link for ${displayName}` : `Copy link for ${displayName}`}
            title={space === 'private' ? 'Copy 24h link' : 'Copy link'}
            className="icon-btn"
          >
            <LinkIcon size={18} />
          </button>
          {authed && (
            <ContextMenu
              space={space}
              label={displayName}
              onRename={() => onRename(file.key, false)}
              onToggleVisibility={() => onToggleVisibility(file.key, false)}
              onDelete={() => onDelete(file.key, false)}
            />
          )}
        </div>
      </td>
    </tr>
  );
}
