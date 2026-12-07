import { cookies } from 'next/headers';
import { verify } from './auth';
export async function authed() {
  const t = (await cookies()).get('s')?.value;
  return !!t && !!(await verify(t));
}
