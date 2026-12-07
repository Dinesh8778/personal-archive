'use client';
import { useEffect, useRef, useState } from 'react';
import { viewKind } from '@/lib/viewKind';
import './viewer.css';

export default function Viewer({ file, onClose }) {
  const url = `/f/${encodeURI(file.key)}?inline`;
  const k = viewKind(file.name);
  const host = useRef(null);
  const [text, setText] = useState(null);
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    const esc = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        if (k === 'text') {
          const t = await (await fetch(url)).text();
          if (!dead) setText(t.slice(0, 500000));
        } else if (k === 'docx') {
          const blob = await (await fetch(url)).blob();
          const { renderAsync } = await import('docx-preview');
          if (!dead && host.current) await renderAsync(blob, host.current);
        } else if (k === 'xlsx') {
          const blob = await (await fetch(url)).blob();
          const { readSheet } = await import('read-excel-file/browser');
          const data = await readSheet(blob);
          if (!dead) setRows(data.slice(0, 500));
        }
      } catch { if (!dead) setErr('This file could not be previewed. Use Download instead.'); }
    })();
    return () => { dead = true; };
  }, [url, k]);

  const cell = c => (c instanceof Date ? c.toLocaleDateString() : String(c ?? ''));
  return (
    <div className="viewer" role="dialog" aria-label={file.name}>
      <div className="vhead">
        <span className="ttl">{file.name}</span>
        <a href={`/f/${encodeURI(file.key)}`}>Download</a>
        <a href={url} target="_blank" rel="noreferrer">Open in new tab</a>
        <button onClick={onClose}>Close</button>
      </div>
      <div className={'vbody' + (k === 'pdf' ? ' pdf' : '')}>
        {k === 'image' && <img src={url} alt={file.name} />}
        {k === 'pdf' && <iframe src={url} title={file.name} />}
        {k === 'video' && <video src={url} controls />}
        {k === 'audio' && <audio src={url} controls />}
        {k === 'text' && <pre>{text ?? 'Loading...'}</pre>}
        {k === 'docx' && <div ref={host} className="docx-host" />}
        {k === 'xlsx' && (rows ? <table className="sheet"><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{cell(c)}</td>)}</tr>)}</tbody></table> : !err && <p className="note">Loading...</p>)}
        {err && <p className="note">{err}</p>}
      </div>
    </div>
  );
}
