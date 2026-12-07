'use client';
import { CloseIcon, CreateFolderIcon, SearchIcon, UploadFileIcon } from './Icons';

export default function FileToolbar({
  space,
  q,
  onSearchChange,
  authed,
  itemCount,
  onOpenCreateFolder,
  onOpenUpload,
}) {
  return (
    <div className="toolbar">
      <div className="search-wrap">
        <span className={`search-icon ${q ? 'active' : ''}`}>
          <SearchIcon size={18} />
        </span>
        <input
          type="text"
          value={q}
          onChange={e => onSearchChange(e.target.value)}
          placeholder={`Search ${space} files and folders...`}
          aria-label="Search files and folders"
          className={`search-input ${q ? 'has-value' : ''}`}
        />
        {q && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="search-clear"
          >
            <CloseIcon size={16} />
          </button>
        )}
      </div>

      {authed ? (
        <div className="toolbar-actions owner-grid">
          <button type="button" onClick={onOpenCreateFolder} className="btn">
            <CreateFolderIcon size={18} />
            <span>New folder</span>
          </button>
          <button type="button" onClick={onOpenUpload} className="btn btn-primary">
            <UploadFileIcon size={18} />
            <span>Upload files</span>
          </button>
        </div>
      ) : (
        <span className="t-mono-sm toolbar-count">
          {q ? `${itemCount} ${itemCount === 1 ? 'result' : 'results'} for "${q}"` : `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
        </span>
      )}
    </div>
  );
}
