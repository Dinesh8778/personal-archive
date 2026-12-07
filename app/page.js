'use client';
import { useCallback, useEffect, useState } from 'react';
import { kind, CATS } from '@/lib/types';

const LIMIT = 10e9; // B2 free storage
const fmt = n => (n >= 1e9 ? (n / 1e9).toFixed(2) + ' GB' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.ceil((n || 0) / 1e3) + ' KB');
const post = (url, body) => fetch(url, { method: 'POST', body: JSON.stringify(body) }).then(r => r.json().catch(() => ({})));
const join = (...p) => p.filter(Boolean).join('/');

const P = {
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  upload: <path d="M12 16V4m0 0L8 8m4-4l4 4M4 20h16" />,
  plus: <path d="M12 5v14M5 12h14" />,
  out: <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10" />,
};
const Svg = ({ n }) => (
  <svg className="si" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>
);

function FileIcon({ name }) {
  const { label, color } = kind(name);
  return (
    <svg className="ico" viewBox="0 0 32 40" aria-hidden="true">
      <path d="M5 1h15l9 9v27a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill={color} />
      <path d="M20 1l9 9h-7a2 2 0 0 1-2-2z" fill="#fff" opacity=".4" />
      <text x="16" y="29" textAnchor="middle" fontSize={label.length > 3 ? 7 : 9} fontWeight="700" fill="#fff" fontFamily="system-ui, sans-serif">{label}</text>
    </svg>
  );
}
const FolderIcon = () => (
  <svg className="ico" viewBox="0 0 32 40" aria-hidden="true">
    <path d="M2 11a3 3 0 0 1 3-3h7l3 3h12a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" fill="#5B6B85" />
    <path d="M2 16h28v13a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" fill="#7F8FAA" />
  </svg>
);

export default function Files() {
  const [authed, setAuthed] = useState(false);
  const [space, setSpace] = useState('public');
  const [path, setPath] = useState('');
  const [q, setQ] = useState('');
  const [data, setData] = useState({ files: [], folders: [] });
  const [usage, setUsage] = useState({});
  const [msg, setMsg] = useState('');
  const [asking, setAsking] = useState(false);
  const [drag, setDrag] = useState(null);
  const [hot, setHot] = useState(null);

  const load = useCallback(async () => {
    const r = await fetch(`/api/list?space=${space}&path=${encodeURIComponent(path)}&q=${encodeURIComponent(q)}`);
    if (r.status === 401) { setAuthed(false); setSpace('public'); setPath(''); return; }
    if (r.ok) setData(await r.json());
  }, [space, path, q]);
  const loadUsage = useCallback(async fresh => setUsage(await (await fetch('/api/usage' + (fresh ? '?fresh=1' : ''))).json()), []);

  useEffect(() => { fetch('/api/me').then(r => r.json()).then(d => setAuthed(d.authed)); loadUsage(); }, [loadUsage]);
  useEffect(() => { const t = setTimeout(load, q ? 300 : 0); return () => clearTimeout(t); }, [load, q]);
  useEffect(() => { if (!msg || asking) return; const t = setTimeout(() => setMsg(''), 3500); return () => clearTimeout(t); }, [msg, asking]);

  const go = s => { setSpace(s); setPath(''); setQ(''); };
  const refresh = () => { load(); loadUsage(true); };
  async function op(body) { const r = await post('/api/manage', body); if (r.error) setMsg(r.error); refresh(); }

  async function signIn(e) {
    e.preventDefault();
    const r = await fetch('/api/login', { method: 'POST', body: JSON.stringify({ password: e.target.p.value }) });
    if (r.ok) { setAuthed(true); setAsking(false); setMsg(''); go('private'); } else setMsg('Wrong password');
  }
  async function signOut() { await fetch('/api/logout', { method: 'POST' }); setAuthed(false); go('public'); }

  async function upload(list) {
    for (const f of list) {
      setMsg(`Uploading ${f.name}...`);
      const { url } = await post('/api/upload-url', { space, path, name: f.name, type: f.type });
      const p = url && (await fetch(url, { method: 'PUT', body: f, headers: { 'Content-Type': f.type || 'application/octet-stream' } }));
      if (!p || !p.ok) { setMsg(`Upload failed for ${f.name}. Check the bucket CORS rules.`); return; }
    }
    setMsg('Upload finished');
    refresh();
  }

  const mkdir = () => { const name = prompt('Folder name'); if (name) op({ action: 'mkdir', space, path, name }); };
  const rename = (key, folder) => {
    const old = key.split('/').pop();
    const n = prompt('New name', old);
    if (n && n !== old) op({ action: 'move', from: key, to: key.slice(0, key.lastIndexOf('/') + 1) + n, folder });
  };
  const flip = (key, folder) => op({ action: 'move', from: key, to: (space === 'public' ? 'private/' : 'public/') + key.split('/').slice(1).join('/'), folder });
  const del = (key, folder) => confirm(`Delete ${key.split('/').pop()}${folder ? ' and everything in it' : ''}?`) && op({ action: 'delete', key, folder });
  async function link(key) {
    const pub = key.startsWith('public/');
    const l = pub ? `${location.origin}/f/${encodeURI(key)}?inline` : (await post('/api/manage', { action: 'share', key })).link;
    await navigator.clipboard.writeText(l);
    setMsg(pub ? 'Public link copied' : 'Link copied, valid for 24 hours');
  }
  const drop = folder => {
    if (drag) {
      const dest = join(space, path, folder, drag.key.split('/').pop());
      if (dest !== drag.key) op({ action: 'move', from: drag.key, to: dest, folder: drag.folder });
    }
    setDrag(null); setHot(null);
  };

  const crumbs = path.split('/').filter(Boolean);
  const used = usage.total || 0;
  const acts = (key, folder) => (
    <td className="acts">
      {!folder && <><a className="btn" href={`/f/${encodeURI(key)}`}>Download</a><button onClick={() => link(key)}>Copy link</button></>}
      {authed && <>
        <button onClick={() => rename(key, folder)}>Rename</button>
        <button onClick={() => flip(key, folder)}>Make {space === 'public' ? 'private' : 'public'}</button>
        <button className="del" onClick={() => del(key, folder)}>Delete</button>
      </>}
    </td>
  );

  return (
    <div className="app"
      onDragOver={e => { if (authed && !drag) e.preventDefault(); }}
      onDrop={e => { if (authed && !drag && e.dataTransfer.files.length) { e.preventDefault(); upload([...e.dataTransfer.files]); } }}>
      <aside>
        <h1>Files</h1>
        <button className={'nav' + (space === 'public' ? ' on' : '')} onClick={() => go('public')}><Svg n="globe" />Public files</button>
        <button className={'nav' + (space === 'private' ? ' on' : '')} onClick={() => (authed ? go('private') : (setMsg(''), setAsking(true)))}><Svg n="lock" />Private files</button>
        {authed && <button className="nav out" onClick={signOut}><Svg n="out" />Log out</button>}
      </aside>

      <main>
        <section className="tracker">
          <div className="big">
            <strong>{fmt(used)}</strong><span>of 10 GB used</span>
            {used > LIMIT * 0.8 && <span className="warn">Almost full</span>}
          </div>
          <div className="meter" role="img" aria-label={`${fmt(used)} of 10 GB used`}>
            {CATS.map(([k, , c]) => usage.types?.[k] ? <i key={k} style={{ width: `${Math.max((usage.types[k] / LIMIT) * 100, 0.8)}%`, background: c }} /> : null)}
          </div>
          <ul className="legend">
            {CATS.map(([k, l, c]) => usage.types?.[k] ? <li key={k}><b style={{ background: c }} />{l}<em>{fmt(usage.types[k])}</em></li> : null)}
          </ul>
        </section>

        <div className="bar">
          <label className="search"><Svg n="search" />
            <input placeholder={`Search ${space} files`} value={q} onChange={e => setQ(e.target.value)} aria-label="Search files" />
          </label>
          {authed && <>
            <label className="btn primary"><Svg n="upload" />Upload<input type="file" multiple hidden onChange={e => { upload([...e.target.files]); e.target.value = ''; }} /></label>
            <button onClick={mkdir}><Svg n="plus" />New folder</button>
          </>}
        </div>

        <nav className="crumbs">
          <a onClick={() => { setPath(''); setQ(''); }}>{space === 'public' ? 'Public files' : 'Private files'}</a>
          {crumbs.map((c, i) => <span key={i}> / <a onClick={() => setPath(crumbs.slice(0, i + 1).join('/'))}>{c}</a></span>)}
          {q && <span> / results for "{q}"</span>}
        </nav>

        <table>
          <thead><tr><th>Name</th><th>Size</th><th className="date">Modified</th><th></th></tr></thead>
          <tbody>
            {data.folders.map(f => (
              <tr key={'d' + f} className={'row' + (hot === f ? ' hot' : '')} draggable={authed}
                  onDragStart={() => setDrag({ key: join(space, path, f), folder: true })} onDragEnd={() => { setDrag(null); setHot(null); }}
                  onDragOver={e => { if (drag) { e.preventDefault(); setHot(f); } }} onDragLeave={() => setHot(null)}
                  onDrop={e => { e.preventDefault(); drop(f); }}>
                <td><a className="name" onClick={() => { setPath(join(path, f)); setQ(''); }}><FolderIcon />{f}</a></td>
                <td className="size">-</td><td className="date"></td>
                {acts(join(space, path, f), true)}
              </tr>
            ))}
            {data.files.map(f => (
              <tr key={f.key} className="row" draggable={authed}
                  onDragStart={() => setDrag({ key: f.key, folder: false })} onDragEnd={() => { setDrag(null); setHot(null); }}>
                <td><a className="name" href={`/f/${encodeURI(f.key)}?inline`} target="_blank" rel="noreferrer"><FileIcon name={f.name} />{f.name}</a></td>
                <td className="size">{fmt(f.size)}</td>
                <td className="date">{new Date(f.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                {acts(f.key, false)}
              </tr>
            ))}
          </tbody>
        </table>
        {!data.files.length && !data.folders.length && (
          <p className="empty">{q ? 'No matches.' : authed ? 'Nothing here yet. Upload files or create a folder.' : 'No public files yet.'}</p>
        )}
      </main>

      {msg && !asking && <div className="msg" role="status">{msg}</div>}
      {asking && (
        <div className="modal" onClick={() => setAsking(false)}>
          <form onClick={e => e.stopPropagation()} onSubmit={signIn}>
            <h2>Private files</h2>
            <input name="p" type="password" placeholder="Password" autoFocus />
            <button className="primary" style={{ justifyContent: 'center' }}>Unlock</button>
            {msg && <p className="err">{msg}</p>}
          </form>
        </div>
      )}
    </div>
  );
}
