'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import CreateFolderModal from '@/components/CreateFolderModal';
import DeleteConfirmationModal from '@/components/DeleteConfirmationModal';
import FileCardList from '@/components/FileCard';
import FileTable from '@/components/FileTable';
import FileToolbar from '@/components/FileToolbar';
import { CloudUploadIcon } from '@/components/Icons';
import MobileHeader from '@/components/MobileHeader';
import PrivateLoginModal from '@/components/PrivateLoginModal';
import RenameModal from '@/components/RenameModal';
import Sidebar from '@/components/Sidebar';
import StorageTracker from '@/components/StorageTracker';
import Toast from '@/components/Toast';
import UploadModal from '@/components/UploadModal';
import UploadQueue from '@/components/UploadQueue';
import WorkspaceHeader from '@/components/WorkspaceHeader';
import { joinKey } from '@/lib/format';
import Viewer from './Viewer';

const post = (url, body) =>
  fetch(url, { method: 'POST', body: JSON.stringify(body) }).then(r => r.json().catch(() => ({})));

export default function Files() {
  const [dark, setDark] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [space, setSpace] = useState('public');
  const [path, setPath] = useState('');
  const [q, setQ] = useState('');
  const [data, setData] = useState({ files: [], folders: [] });
  const [usage, setUsage] = useState({});
  const [toast, setToast] = useState('');
  const [view, setView] = useState(null);

  // Drag state: internal row drag vs external file drop
  const [drag, setDrag] = useState(null);
  const [hotFolder, setHotFolder] = useState(null);
  const [externalDrag, setExternalDrag] = useState(false);
  const dragDepth = useRef(0);

  // Modals
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [createFolderOpen, setCreateFolderOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [modalBusy, setModalBusy] = useState(false);
  const [modalError, setModalError] = useState('');

  // Upload queue (shared between UploadModal and inline workspace drop queue)
  const [uploadQueue, setUploadQueue] = useState([]);
  const [showInlineQueue, setShowInlineQueue] = useState(false);
  const uploadSeq = useRef(0);

  // Sync theme state on mount (head script in layout.js already set .dark before paint)
  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = useCallback(() => {
    setDark(prev => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('theme', next ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const load = useCallback(async () => {
    const r = await fetch(`/api/list?space=${space}&path=${encodeURIComponent(path)}&q=${encodeURIComponent(q)}`);
    if (r.status === 401) {
      setAuthed(false);
      setSpace('public');
      setPath('');
      return;
    }
    if (r.ok) setData(await r.json());
  }, [space, path, q]);

  const loadUsage = useCallback(async fresh => {
    const r = await fetch('/api/usage' + (fresh ? '?fresh=1' : ''));
    if (r.ok) setUsage(await r.json());
  }, []);

  useEffect(() => {
    fetch('/api/me').then(r => r.json()).then(d => setAuthed(!!d.authed)).catch(() => {});
    loadUsage();
  }, [loadUsage]);

  useEffect(() => {
    const t = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const go = s => {
    setSpace(s);
    setPath('');
    setQ('');
  };

  const refresh = useCallback(() => {
    load();
    loadUsage(true);
  }, [load, loadUsage]);

  const handleSelectSpace = s => {
    if (s === 'private' && !authed) {
      setLoginError('');
      setLoginOpen(true);
      return;
    }
    go(s);
  };

  async function handleSignIn(password) {
    setLoginBusy(true);
    setLoginError('');
    try {
      const r = await fetch('/api/login', {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      if (r.ok) {
        setAuthed(true);
        setLoginOpen(false);
        setLoginError('');
        go('private');
      } else {
        setLoginError('Incorrect password. Check your key and try again.');
      }
    } catch {
      setLoginError('Unable to reach the server. Please try again.');
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleSignOut() {
    await fetch('/api/logout', { method: 'POST' });
    setAuthed(false);
    go('public');
  }

  const updateQueueItem = useCallback((id, patch) => {
    setUploadQueue(prev => prev.map(item => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const uploadSingle = useCallback(
    async item => {
      const { id, file, targetSpace, targetPath } = item;
      updateQueueItem(id, { status: 'uploading', loaded: 0, pct: 0, error: '' });

      try {
        const { url, error } = await post('/api/upload-url', {
          space: targetSpace,
          path: targetPath,
          name: file.name,
          type: file.type,
        });

        if (!url) {
          updateQueueItem(id, {
            status: 'error',
            error: error || `Could not get upload URL for ${file.name}.`,
          });
          return;
        }

        await new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('PUT', url);
          xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');

          xhr.upload.onprogress = evt => {
            if (evt.lengthComputable && evt.total > 0) {
              const pct = Math.min(100, Math.round((evt.loaded / evt.total) * 100));
              updateQueueItem(id, { loaded: evt.loaded, pct });
            }
          };

          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve();
            } else {
              reject(new Error(`Upload failed (${xhr.status}). Check the bucket CORS rules.`));
            }
          };

          xhr.onerror = () => {
            reject(new Error(`Upload failed for ${file.name}. Check the bucket CORS rules.`));
          };

          xhr.onabort = () => {
            reject(new Error('Upload aborted.'));
          };

          xhr.send(file);
        });

        updateQueueItem(id, { status: 'done', loaded: file.size, pct: 100, error: '' });
        refresh();
      } catch (err) {
        updateQueueItem(id, {
          status: 'error',
          error: err?.message || `Upload failed for ${file.name}.`,
        });
      }
    },
    [refresh, updateQueueItem]
  );

  const enqueueFiles = useCallback(
    (fileList, inline) => {
      if (!fileList?.length) return;
      const newItems = fileList.map(file => ({
        id: `u-${++uploadSeq.current}`,
        file,
        name: file.name,
        size: file.size,
        loaded: 0,
        pct: 0,
        status: 'uploading',
        error: '',
        targetSpace: space,
        targetPath: path,
      }));
      setUploadQueue(prev => [...newItems, ...prev]);
      if (inline) setShowInlineQueue(true);
      newItems.forEach(item => {
        uploadSingle(item);
      });
    },
    [path, space, uploadSingle]
  );

  const handleRetryUpload = useCallback(
    id => {
      const target = uploadQueue.find(item => item.id === id);
      if (target) uploadSingle(target);
    },
    [uploadQueue, uploadSingle]
  );

  async function op(body) {
    const r = await post('/api/manage', body);
    if (r.error) setToast(r.error);
    refresh();
    return r;
  }

  async function handleCreateFolder(name) {
    setModalBusy(true);
    setModalError('');
    const r = await post('/api/manage', { action: 'mkdir', space, path, name });
    setModalBusy(false);
    if (r.error) {
      setModalError(r.error);
      return;
    }
    setCreateFolderOpen(false);
    refresh();
    setToast(`Created folder "${name}"`);
  }

  async function handleRename(newName) {
    if (!renameTarget) return;
    setModalBusy(true);
    setModalError('');
    const { key, folder } = renameTarget;
    const to = key.slice(0, key.lastIndexOf('/') + 1) + newName;
    const r = await post('/api/manage', { action: 'move', from: key, to, folder });
    setModalBusy(false);
    if (r.error) {
      setModalError(r.error);
      return;
    }
    setRenameTarget(null);
    refresh();
    setToast(`Renamed to "${newName}"`);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setModalBusy(true);
    setModalError('');
    const { key, folder } = deleteTarget;
    const r = await post('/api/manage', { action: 'delete', key, folder });
    setModalBusy(false);
    if (r.error) {
      setModalError(r.error);
      return;
    }
    setDeleteTarget(null);
    refresh();
    setToast('Deleted permanently');
  }

  async function handleToggleVisibility(key, folder) {
    const to = (space === 'public' ? 'private/' : 'public/') + key.split('/').slice(1).join('/');
    const r = await op({ action: 'move', from: key, to, folder });
    if (!r.error) {
      setToast(space === 'public' ? 'Moved to private files' : 'Moved to public files');
    }
  }

  async function handleCopyLink(key) {
    const pub = key.startsWith('public/');
    try {
      const link = pub
        ? `${location.origin}/f/${encodeURI(key)}?inline`
        : (await post('/api/manage', { action: 'share', key })).link;
      if (!link) {
        setToast('Could not generate share link');
        return;
      }
      await navigator.clipboard.writeText(link);
      setToast(pub ? 'Public link copied' : 'Link copied, valid for 24 hours');
    } catch {
      setToast('Could not copy link to clipboard');
    }
  }

  function handleDropOnFolder(folder) {
    if (drag) {
      const dest = joinKey(space, path, folder, drag.key.split('/').pop());
      if (dest !== drag.key) {
        op({ action: 'move', from: drag.key, to: dest, folder: drag.folder });
      }
    }
    setDrag(null);
    setHotFolder(null);
  }

  const itemCount = data.folders.length + data.files.length;
  const currentDest = `/${joinKey(space, path)}`;

  return (
    <div
      className={`shell ${externalDrag ? 'workspace-drag-active' : ''}`}
      onDragEnter={e => {
        if (!authed || drag) return;
        if (e.dataTransfer?.types?.includes('Files')) {
          dragDepth.current += 1;
          setExternalDrag(true);
        }
      }}
      onDragOver={e => {
        if (authed && !drag && e.dataTransfer?.types?.includes('Files')) {
          e.preventDefault();
        }
      }}
      onDragLeave={() => {
        if (!authed || drag) return;
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setExternalDrag(false);
      }}
      onDrop={e => {
        dragDepth.current = 0;
        setExternalDrag(false);
        if (authed && !drag && e.dataTransfer?.files?.length) {
          e.preventDefault();
          enqueueFiles([...e.dataTransfer.files], true);
        }
      }}
    >
      <Sidebar
        space={space}
        authed={authed}
        dark={dark}
        onToggleTheme={toggleTheme}
        onSelectSpace={handleSelectSpace}
        onLogout={handleSignOut}
      />

      <MobileHeader
        space={space}
        authed={authed}
        dark={dark}
        onToggleTheme={toggleTheme}
        onSelectSpace={handleSelectSpace}
        onLogout={handleSignOut}
      />

      <main className="workspace">
        <WorkspaceHeader
          space={space}
          path={path}
          q={q}
          onNavigate={nextPath => {
            setPath(nextPath);
            setQ('');
          }}
        />

        <StorageTracker usage={usage} />

        <FileToolbar
          space={space}
          q={q}
          onSearchChange={setQ}
          authed={authed}
          itemCount={itemCount}
          onOpenCreateFolder={() => {
            setModalError('');
            setCreateFolderOpen(true);
          }}
          onOpenUpload={() => setUploadModalOpen(true)}
        />

        {authed && itemCount > 0 && (
          <div className={`dropzone-banner ${externalDrag ? 'hot' : ''}`}>
            <div className="dropzone-banner-left">
              <CloudUploadIcon size={20} />
              <span className="t-body-sm">
                Drop files here to upload to{' '}
                <span className="t-mono-sm" style={{ color: 'var(--ink)' }}>{currentDest}</span>
                , or drag items onto a folder to move them.
              </span>
            </div>
            <span className="t-mono-sm" style={{ flexShrink: 0 }}>Max 10 GB</span>
          </div>
        )}

        {showInlineQueue && uploadQueue.length > 0 && (
          <UploadQueue
            items={uploadQueue}
            onRetry={handleRetryUpload}
            onDismiss={() => {
              setShowInlineQueue(false);
              setUploadQueue(prev => prev.filter(i => i.status === 'uploading'));
            }}
          />
        )}

        <FileTable
          space={space}
          path={path}
          q={q}
          folders={data.folders}
          files={data.files}
          authed={authed}
          drag={drag}
          hotFolder={hotFolder}
          onOpenFolder={folderName => {
            setPath(joinKey(path, folderName));
            setQ('');
          }}
          onSetDrag={setDrag}
          onSetHotFolder={setHotFolder}
          onDropOnFolder={handleDropOnFolder}
          onView={setView}
          onCopyLink={handleCopyLink}
          onRename={(key, folder) => {
            setModalError('');
            setRenameTarget({ key, folder });
          }}
          onToggleVisibility={handleToggleVisibility}
          onDelete={(key, folder) => {
            setModalError('');
            setDeleteTarget({ key, folder });
          }}
          onClearSearch={() => setQ('')}
          onOpenCreateFolder={() => {
            setModalError('');
            setCreateFolderOpen(true);
          }}
          onOpenUpload={() => setUploadModalOpen(true)}
        />

        <FileCardList
          space={space}
          path={path}
          q={q}
          folders={data.folders}
          files={data.files}
          authed={authed}
          onOpenFolder={folderName => {
            setPath(joinKey(path, folderName));
            setQ('');
          }}
          onView={setView}
          onCopyLink={handleCopyLink}
          onRename={(key, folder) => {
            setModalError('');
            setRenameTarget({ key, folder });
          }}
          onToggleVisibility={handleToggleVisibility}
          onDelete={(key, folder) => {
            setModalError('');
            setDeleteTarget({ key, folder });
          }}
        />
      </main>

      <Toast message={toast} />

      {loginOpen && (
        <PrivateLoginModal
          error={loginError}
          busy={loginBusy}
          onSubmit={handleSignIn}
          onClose={() => {
            setLoginOpen(false);
            setLoginError('');
          }}
        />
      )}

      {uploadModalOpen && (
        <UploadModal
          space={space}
          path={path}
          items={uploadQueue}
          onFilesSelected={files => enqueueFiles(files, false)}
          onRetry={handleRetryUpload}
          onClearDone={() => setUploadQueue(prev => prev.filter(i => i.status !== 'done'))}
          onClose={() => setUploadModalOpen(false)}
        />
      )}

      {createFolderOpen && (
        <CreateFolderModal
          space={space}
          path={path}
          busy={modalBusy}
          error={modalError}
          onSubmit={handleCreateFolder}
          onClose={() => {
            setCreateFolderOpen(false);
            setModalError('');
          }}
        />
      )}

      {renameTarget && (
        <RenameModal
          target={renameTarget}
          busy={modalBusy}
          error={modalError}
          onSubmit={handleRename}
          onClose={() => {
            setRenameTarget(null);
            setModalError('');
          }}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmationModal
          target={deleteTarget}
          busy={modalBusy}
          error={modalError}
          onConfirm={handleDelete}
          onClose={() => {
            setDeleteTarget(null);
            setModalError('');
          }}
        />
      )}

      {view && <Viewer file={view} onClose={() => setView(null)} />}
    </div>
  );
}
