// Signed tokens using Web Crypto, so it runs in middleware and in route handlers.
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const hk = () => crypto.subtle.importKey('raw', enc.encode(process.env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

export async function sign(obj, ttlSec) {
  const p = b64(enc.encode(JSON.stringify({ ...obj, exp: Date.now() + ttlSec * 1000 })));
  const s = b64(new Uint8Array(await crypto.subtle.sign('HMAC', await hk(), enc.encode(p))));
  return p + '.' + s;
}

export async function verify(t) {
  try {
    const [p, s] = t.split('.');
    if (!(await crypto.subtle.verify('HMAC', await hk(), unb64(s), enc.encode(p)))) return null;
    const o = JSON.parse(dec.decode(unb64(p)));
    return o.exp > Date.now() ? o : null;
  } catch { return null; }
}
