'use client';
import { useEffect, useRef, useState } from 'react';
import { DeleteIcon, EditIcon, GlobeIcon, LockIcon, MoreVertIcon } from './Icons';

export default function ContextMenu({ space, label, onRename, onToggleVisibility, onDelete }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = e => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = e => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const flipLabel = space === 'public' ? 'Make private' : 'Make public';

  return (
    <div
      className="ctx-wrap"
      ref={wrapRef}
      onClick={e => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label={`More actions for ${label}`}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(v => !v)}
        className="icon-btn"
        style={open ? { background: 'var(--hover)', color: 'var(--ink)' } : undefined}
      >
        <MoreVertIcon size={18} />
      </button>

      {open && (
        <div className="ctx-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            className="ctx-item"
            onClick={() => {
              setOpen(false);
              onRename();
            }}
          >
            <EditIcon size={16} />
            <span>Rename</span>
          </button>

          <button
            type="button"
            role="menuitem"
            className="ctx-item"
            onClick={() => {
              setOpen(false);
              onToggleVisibility();
            }}
          >
            {space === 'public' ? <LockIcon size={16} /> : <GlobeIcon size={16} />}
            <span>{flipLabel}</span>
          </button>

          <div className="ctx-sep" role="separator" />

          <button
            type="button"
            role="menuitem"
            className="ctx-item danger"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            <DeleteIcon size={16} />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}
