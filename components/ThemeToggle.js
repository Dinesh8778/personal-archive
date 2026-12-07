'use client';
import { MoonIcon, SunIcon } from './Icons';

export default function ThemeToggle({ dark, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="icon-btn icon-btn-bordered"
    >
      {dark ? <MoonIcon size={17} /> : <SunIcon size={17} />}
    </button>
  );
}
