'use client';
import { kind } from '@/lib/types';
import {
  ArchiveZipIcon,
  AudioIcon,
  CodeIcon,
  DocIcon,
  FolderIcon,
  FolderOpenIcon,
  ImageIcon,
  TableChartIcon,
  VideoIcon,
} from './Icons';

export function FolderBadge({ hot = false, size = 'md' }) {
  const cls = `file-badge ${size === 'lg' ? 'lg' : ''} ${hot ? 'badge-folder-hot' : 'badge-folder'}`;
  return (
    <span className={cls} aria-hidden="true">
      {hot ? <FolderOpenIcon size={18} /> : <FolderIcon size={18} />}
    </span>
  );
}

export default function FileIcon({ name, size = 'md' }) {
  const { label, cat } = kind(name);
  let icon = <DocIcon size={18} />;

  if (label === 'IMG') icon = <ImageIcon size={18} />;
  else if (label === 'XLS') icon = <TableChartIcon size={18} />;
  else if (label === 'ZIP') icon = <ArchiveZipIcon size={18} />;
  else if (label === 'AUD') icon = <AudioIcon size={18} />;
  else if (label === 'VID') icon = <VideoIcon size={18} />;
  else if (label === '</>') icon = <CodeIcon size={18} />;

  return (
    <span className={`file-badge ${size === 'lg' ? 'lg' : ''} badge-${cat}`} aria-hidden="true">
      {icon}
    </span>
  );
}

export function splitSearchPath(name, space) {
  const idx = name.lastIndexOf('/');
  if (idx === -1) {
    return { displayName: name, parentPath: `/${space}` };
  }
  return {
    displayName: name.slice(idx + 1),
    parentPath: `/${space}/${name.slice(0, idx)}`,
  };
}

export function HighlightText({ text, query }) {
  if (!query || !query.trim()) return text;
  const q = query.trim();
  const lower = text.toLowerCase();
  const qLower = q.toLowerCase();
  const parts = [];
  let cursor = 0;

  while (cursor < text.length) {
    const idx = lower.indexOf(qLower, cursor);
    if (idx === -1) {
      parts.push(text.slice(cursor));
      break;
    }
    if (idx > cursor) parts.push(text.slice(cursor, idx));
    parts.push(
      <mark key={idx} className="search-hit">
        {text.slice(idx, idx + q.length)}
      </mark>
    );
    cursor = idx + q.length;
  }

  return <>{parts}</>;
}
