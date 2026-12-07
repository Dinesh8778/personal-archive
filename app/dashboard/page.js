'use client';
import { useEffect, useState } from 'react';

const LIMIT = 10e9; // B2 free storage
const fmt = n => (n >= 1e9 ? (n / 1e9).toFixed(2) + ' GB' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.ceil(n / 1e3) + ' KB');
const btn = { padding: '4px 8px', cursor: 'pointer' };

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const r = await fetch('/api/files');
    if (r.status === 401) return (location.href = '/login');
    setFiles(await r.json());
  };
  useEffect(() => { load(); }, []);

  const used = files.reduce((a, f) => a + f.size, 0);
  const act = (action, key) =>
    fetch('/api/files/manage', { method: 'POST', body: JSON.stringify({ action, key }) }).then(r => r.json());

  async function upload(e) {
    for (const f of e.target.files) {
      setMsg(`Uploading ${f.name}...`);
      const r = await fetch('/api/upload-url', { method: 'POST', body: JSON.stringify({ name: f.name, type: f.type }) });
      const { url } = await r.json();
      const p = await fetch(url, { method: 'PUT', body: f, headers: { 'Content-Type': f.type || 'application/octet-stream' } });
      if (!p.ok) { setMsg(`Upload failed for ${f.name}. Check the bucket CORS rules.`); return; }
    }
    e.target.value = '';
    setMsg('');
    load();
  }

  async function copyLink(key) {
    const link = key.startsWith('public/') ? `${location.origin}/f/${key}?inline` : (await act('share', key)).link;
    await navigator.clipboard.writeText(link);
    setMsg(key.startsWith('public/') ? 'Public link copied' : 'Share link copied (valid 24 hours)');
  }

  return (
    <main style={{ maxWidth: 860, margin: '0 auto', padding: 20 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: 22 }}>Files</h1>
        <button style={btn} onClick={async () => { await fetch('/api/logout', { method: 'POST' }); location.href = '/login'; }}>Log out</button>
      </header>

      <p style={{ margin: '4px 0' }}>{fmt(used)} of 10 GB used</p>
      <progress value={used} max={LIMIT} style={{ width: '100%' }} />
      <p style={{ margin: '16px 0' }}><input type="file" multiple onChange={upload} /> <span>{msg}</span></p>

      {files.length === 0 && <p>No files yet. Choose a file above to upload it.</p>}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          {files.map(f => {
            const pub = f.key.startsWith('public/');
            return (
              <tr key={f.key} style={{ borderTop: '1px solid #d6d3d1' }}>
                <td style={{ padding: '8px 4px', wordBreak: 'break-all' }}>{f.key.split('/').slice(1).join('/')}</td>
                <td>{fmt(f.size)}</td>
                <td>{pub ? 'Public' : 'Private'}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <a href={`/f/${f.key}`}><button style={btn}>Download</button></a>{' '}
                  <button style={btn} onClick={() => copyLink(f.key)}>Copy link</button>{' '}
                  <button style={btn} onClick={async () => { await act('toggle', f.key); load(); }}>Make {pub ? 'private' : 'public'}</button>{' '}
                  <button style={btn} onClick={async () => { if (confirm('Delete this file?')) { await act('delete', f.key); load(); } }}>Delete</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </main>
  );
}
