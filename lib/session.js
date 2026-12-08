import { cookies, headers } from 'next/headers';
import { verify } from './auth';

export async function authed() {
  const h = (await headers()).get('authorization') || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : (await cookies()).get('s')?.value;
  const o = t ? await verify(t) : null;
  return !!o && o.u === 1; // share tokens carry k, never u, so they cannot log in
}
