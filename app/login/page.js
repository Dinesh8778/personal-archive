'use client';
export default function Login() {
  async function go(e) {
    e.preventDefault();
    const r = await fetch('/api/login', { method: 'POST', body: JSON.stringify({ password: e.target.p.value }) });
    if (r.ok) location.href = '/dashboard';
    else alert('Wrong password');
  }
  return (
    <form onSubmit={go} style={{ maxWidth: 320, margin: '20vh auto', display: 'grid', gap: 12, padding: 16 }}>
      <h1 style={{ fontSize: 22, margin: 0 }}>Files</h1>
      <input name="p" type="password" placeholder="Password" autoFocus style={{ padding: 10, fontSize: 16 }} />
      <button style={{ padding: 10, fontSize: 16 }}>Log in</button>
    </form>
  );
}
