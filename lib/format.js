export const STORAGE_LIMIT = 10e9; // 10 GB Backblaze B2 free storage

export const CAT_COLORS = {
  images: 'var(--cat-images)',
  docs: 'var(--cat-docs)',
  archives: 'var(--cat-archives)',
  media: 'var(--cat-media)',
  other: 'var(--cat-other)',
};

export function fmtBytes(n) {
  if (!n) return '0 B';
  if (n >= 1e9) return (n / 1e9).toFixed(2) + ' GB';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + ' MB';
  return Math.ceil(n / 1e3) + ' KB';
}

export function fmtUsedHeadline(n) {
  if (!n) return '0.00 GB';
  return fmtBytes(n);
}

export function fmtRemainingGb(used) {
  const rem = Math.max(STORAGE_LIMIT - (used || 0), 0);
  return (rem / 1e9).toFixed(2) + ' GB';
}

export function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export const joinKey = (...parts) => parts.filter(Boolean).join('/');
