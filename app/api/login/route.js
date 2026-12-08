import { scryptSync, timingSafeEqual } from 'crypto';
import { sign } from '@/lib/auth';

export async function POST(req) {
  const { password = '', client } = await req.json();
  const [salt, hash] = process.env.DASHBOARD_PASSWORD_HASH.split(':');
  const ok = timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, 'hex'));
  if (!ok) {
    await new Promise(r => setTimeout(r, 1000)); // slow down guessing
    return Response.json({ error: 'bad password' }, { status: 401 });
  }
  const age = 7 * 86400;
  const body = client === 'mobile'
    ? { ok: true, token: await sign({ u: 1 }, 30 * 86400) }
    : { ok: true };
  const res = Response.json(body);
  res.headers.append('Set-Cookie', `s=${await sign({ u: 1 }, age)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${age}`);
  return res;
}
