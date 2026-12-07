'use client';
import { joinKey } from '@/lib/format';
import { FileRow, FolderRow } from './FileRow';
import { CloudUploadIcon, CreateFolderIcon, FolderOpenIcon, SearchIcon, UploadFileIcon } from './Icons';

export default function FileTable({
  space,
  path,
  q,
  folders,
  files,
  authed,
  drag,
  hotFolder,
  onOpenFolder,
  onSetDrag,
  onSetHotFolder,
  onDropOnFolder,
  onView,
  onCopyLink,
  onRename,
  onToggleVisibility,
  onDelete,
  onClearSearch,
  onOpenCreateFolder,
  onOpenUpload,
}) {
  const isEmpty = !folders.length && !files.length;

  if (isEmpty) {
    if (q) {
      return (
        <section className="empty-state" aria-label="No search results">
          <div className="empty-icon-box">
            <SearchIcon size={24} />
          </div>
          <div className="empty-copy">
            <h2 className="t-headline-md">No matching files.</h2>
            <p className="t-body-sm">No files matched &ldquo;{q}&rdquo; in {space} storage.</p>
          </div>
          <button type="button" onClick={onClearSearch} className="btn">
            Clear search
          </button>
        </section>
      );
    }

    if (authed) {
      const folderName = path ? path.split('/').filter(Boolean).pop() : null;
      return (
        <section className="empty-state dashed" aria-label="Empty folder">
          <div className="empty-icon-box">
            {folderName ? <FolderOpenIcon size={24} /> : <CloudUploadIcon size={24} />}
          </div>
          <div className="empty-copy">
            <h2 className="t-headline-md">
              {folderName ? 'This folder is empty.' : 'Nothing here yet.'}
            </h2>
            <p className="t-body-sm">
              {folderName
                ? `Drop files here to upload, or create a subfolder inside ${folderName}.`
                : `Files and folders will appear here. Drop files anywhere or create a folder to organize your ${space} archive.`}
            </p>
          </div>
          <div className="toolbar-actions">
            <button type="button" onClick={onOpenCreateFolder} className="btn">
              <CreateFolderIcon size={18} />
              <span>New folder</span>
            </button>
            <button type="button" onClick={onOpenUpload} className="btn btn-primary">
              <UploadFileIcon size={18} />
              <span>Upload files</span>
            </button>
          </div>
        </section>
      );
    }

    return (
      <section className="empty-state" aria-label="Empty public archive">
        <div className="empty-icon-box">
          <FolderOpenIcon size={24} />
        </div>
        <div className="empty-copy">
          <h2 className="t-headline-md">Nothing here yet.</h2>
          <p className="t-body-sm">
            Shared files and folders will appear here once published by the archive owner.
          </p>
        </div>
      </section>
    );
  }

  return (
    <div className="table-card">
      <table className="file-table">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col" className="col-size">Size</th>
            <th scope="col" className="col-date">Modified</th>
            <th scope="col" className="col-acts">Actions</th>
          </tr>
        </thead>
        <tbody>
          {folders.map(f => {
            const folderKey = joinKey(space, path, f);
            return (
              <FolderRow
                key={'d-' + f}
                name={f}
                folderKey={folderKey}
                space={space}
                authed={authed}
                isHot={hotFolder === f}
                hasDrag={!!drag}
                onOpen={() => onOpenFolder(f)}
                onDragStart={() => onSetDrag({ key: folderKey, folder: true })}
                onDragEnd={() => {
                  onSetDrag(null);
                  onSetHotFolder(null);
                }}
                onDragOver={() => onSetHotFolder(f)}
                onDragLeave={() => onSetHotFolder(null)}
                onDrop={() => onDropOnFolder(f)}
                onRename={onRename}
                onToggleVisibility={onToggleVisibility}
                onDelete={onDelete}
              />
            );
          })}

          {files.map(f => (
            <FileRow
              key={f.key}
              file={f}
              space={space}
              q={q}
              authed={authed}
              onView={onView}
              onCopyLink={onCopyLink}
              onDragStart={() => onSetDrag({ key: f.key, folder: false })}
              onDragEnd={() => {
                onSetDrag(null);
                onSetHotFolder(null);
              }}
              onRename={onRename}
              onToggleVisibility={onToggleVisibility}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
