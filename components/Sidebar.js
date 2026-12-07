'use client';
import {
  BrandLogo,
  FolderSharedIcon,
  GlobeIcon,
  LockIcon,
  LockOpenIcon,
  LogoutIcon,
} from './Icons';
import ThemeToggle from './ThemeToggle';

export default function Sidebar({ space, authed, dark, onToggleTheme, onSelectSpace, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="brand-row">
          <div className="brand-id">
            <div className="brand-mark">
              <BrandLogo />
            </div>
            <div className="brand-text">
              <span className="t-title-md brand-title">Personal Archive</span>
              <span className="t-body-sm brand-sub">Personal file server</span>
            </div>
          </div>
          <ThemeToggle dark={dark} onToggle={onToggleTheme} />
        </div>

        <nav className="sidebar-nav" aria-label="Archive sections">
          <button
            type="button"
            onClick={() => onSelectSpace('public')}
            aria-current={space === 'public' ? 'page' : undefined}
            className={`nav-item ${space === 'public' ? 'active' : ''}`}
          >
            <span className="nav-item-left">
              <GlobeIcon size={18} className={space === 'public' ? 'nav-icon-active' : ''} />
              <span>Public Files</span>
            </span>
            {space === 'public' && <span className="status-dot" aria-hidden="true" />}
          </button>

          <div className="nav-sep" role="separator" />

          <button
            type="button"
            onClick={() => onSelectSpace('private')}
            aria-current={space === 'private' ? 'page' : undefined}
            className={`nav-item ${space === 'private' ? 'active' : ''}`}
          >
            <span className="nav-item-left">
              <FolderSharedIcon size={18} className={space === 'private' ? 'nav-icon-active' : ''} />
              <span>Private Files</span>
            </span>
            <span className="nav-item-right">
              {space === 'private' && <span className="status-dot" aria-hidden="true" />}
              {authed ? (
                <span aria-label="Unlocked" title="Unlocked" style={{ color: 'var(--secondary)', display: 'inline-flex' }}>
                  <LockOpenIcon size={16} />
                </span>
              ) : (
                <span aria-label="Locked" title="Locked" style={{ display: 'inline-flex' }}>
                  <LockIcon size={16} />
                </span>
              )}
            </span>
          </button>
        </nav>
      </div>

      <div className="sidebar-bottom">
        {authed && (
          <button type="button" onClick={onLogout} className="logout-btn">
            <LogoutIcon size={16} />
            <span>Log out</span>
          </button>
        )}

        <div className="storage-meta">
          <div className="storage-meta-row">
            <span className="status-dot status-dot-lg" aria-hidden="true" />
            <span className="t-label-md storage-meta-label">Personal storage</span>
          </div>
          <span className="t-mono-sm storage-meta-sub">
            Backblaze B2 · {authed ? 'Owner' : 'Read-only'}
          </span>
        </div>
      </div>
    </aside>
  );
}
