'use client';
import Breadcrumbs from './Breadcrumbs';
import { ArrowBackIcon } from './Icons';

export default function WorkspaceHeader({ space, path, q, onNavigate }) {
  const crumbs = path ? path.split('/').filter(Boolean) : [];
  const currentFolder = crumbs[crumbs.length - 1];
  const parentPath = crumbs.slice(0, -1).join('/');

  const title = currentFolder
    ? currentFolder
    : space === 'public'
      ? 'Public files'
      : 'Private files';

  const subtitle = space === 'public'
    ? 'Browse and access shared files.'
    : 'Your personal storage space.';

  return (
    <header className="ws-header">
      <Breadcrumbs space={space} path={path} q={q} onNavigate={onNavigate} />
      <div className="ws-title-row">
        {currentFolder && (
          <button
            type="button"
            onClick={() => onNavigate(parentPath)}
            aria-label={`Go back to ${crumbs[crumbs.length - 2] || (space === 'public' ? 'Public files' : 'Private files')}`}
            className="icon-btn icon-btn-bordered"
          >
            <ArrowBackIcon size={18} />
          </button>
        )}
        <h1 className="t-headline-lg">{title}</h1>
      </div>
      <p className="t-body-sm ws-subtitle">{subtitle}</p>
    </header>
  );
}
