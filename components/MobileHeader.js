'use client';
import { BrandLogo, GlobeIcon, LockIcon, LockOpenIcon, LogoutIcon } from './Icons';
import ThemeToggle from './ThemeToggle';

export default function MobileHeader({ space, authed, dark, onToggleTheme, onSelectSpace, onLogout }) {
  return (
    <header className="mobile-header">
      <div className="mobile-header-top">
        <div className="brand-id">
          <div className="brand-mark mobile-brand-mark">
            <BrandLogo />
          </div>
          <span className="t-title-md brand-title">Personal Archive</span>
        </div>

        <div className="mobile-header-actions">
          {!authed && <span className="t-mono-sm" style={{ color: 'var(--ink-muted)' }}>Read-only</span>}
          <ThemeToggle dark={dark} onToggle={onToggleTheme} />
          {authed && (
            <button type="button" onClick={onLogout} className="btn btn-sm" style={{ color: 'var(--ink-muted)' }}>
              <LogoutIcon size={15} />
              <span>Log out</span>
            </button>
          )}
        </div>
      </div>

      <nav className="mobile-segmented" aria-label="Archive sections">
        <button
          type="button"
          onClick={() => onSelectSpace('public')}
          aria-current={space === 'public' ? 'page' : undefined}
          className={`mobile-seg-btn ${space === 'public' ? 'active' : ''}`}
        >
          <GlobeIcon size={16} className={space === 'public' ? 'nav-icon-active' : ''} />
          <span>Public Files</span>
        </button>
        <button
          type="button"
          onClick={() => onSelectSpace('private')}
          aria-current={space === 'private' ? 'page' : undefined}
          className={`mobile-seg-btn ${space === 'private' ? 'active' : ''}`}
        >
          {authed ? (
            <LockOpenIcon size={15} className={space === 'private' ? 'nav-icon-active' : ''} />
          ) : (
            <LockIcon size={15} />
          )}
          <span>Private Files</span>
        </button>
      </nav>
    </header>
  );
}
