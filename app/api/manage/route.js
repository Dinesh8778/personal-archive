import { PutObjectCommand } from '@aws-sdk/client-s3';
import { s3, Bucket } from '@/lib/b2';
import { cleanKey, listAll, move, remove } from '@/lib/ops';
import { authed } from '@/lib/session';
import { sign } from '@/lib/auth';
export const maxDuration = 60;

export async function POST(req) {
  if (!(await authed())) return new Response('Unauthorized', { status: 401 });
  const b = await req.json();
  const err = m => Response.json({ error: m }, { status: 400 });
  const ok = () => Response.json({ ok: true });

  if (b.action === 'mkdir') {
    const k = cleanKey(`${b.space}/${b.path || ''}/${b.name}`);
    if (!k) return err('Invalid folder name');
    await s3.send(new PutObjectCommand({ Bucket, Key: k + '/.keep', Body: '' })); // marker so empty folders show up
    return ok();
  }
  const from = cleanKey(b.from || b.key);
  if (!from) return err('Invalid path');

  if (b.action === 'share') {
    const t = await sign({ k: from }, (b.hours || 24) * 3600);
    return Response.json({ link: `${new URL(req.url).origin}/f/${encodeURI(from)}?t=${t}` });
  }
  if (b.action === 'delete') {
    if (b.folder) for (const o of await listAll(from + '/')) await remove(o.Key);
    else await remove(from);
    return ok();
  }
  if (b.action === 'move') {
    const to = cleanKey(b.to);
    if (!to) return err('Invalid destination');
    if (to === from) return ok();
    if (b.folder) {
      if (to.startsWith(from + '/')) return err('A folder cannot be moved into itself');
      for (const o of await listAll(from + '/')) await move(o.Key, to + o.Key.slice(from.length));
    } else await move(from, to);
    return ok();
  }
  return err('Unknown action');
}
