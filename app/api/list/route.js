import { ListObjectsV2Command } from '@aws-sdk/client-s3';
import { s3, Bucket } from '@/lib/b2';
import { cleanKey, listAll } from '@/lib/ops';
import { authed } from '@/lib/session';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  const u = new URL(req.url);
  const space = u.searchParams.get('space') === 'private' ? 'private' : 'public';
  if (space === 'private' && !(await authed())) return new Response('Unauthorized', { status: 401 });
  const dir = cleanKey(space + '/' + (u.searchParams.get('path') || ''));
  if (!dir) return Response.json({ error: 'bad path' }, { status: 400 });
  const base = dir + '/';
  const q = (u.searchParams.get('q') || '').toLowerCase().trim();
  const files = [], folders = [];

  if (q) { // search the whole space, any depth
    for (const o of await listAll(space + '/')) {
      const rel = o.Key.slice(space.length + 1);
      if (!o.Key.endsWith('/.keep') && rel.toLowerCase().includes(q)) files.push({ key: o.Key, name: rel, size: o.Size, date: o.LastModified });
    }
    return Response.json({ files, folders });
  }
  let t;
  do {
    const r = await s3.send(new ListObjectsV2Command({ Bucket, Prefix: base, Delimiter: '/', ContinuationToken: t }));
    folders.push(...(r.CommonPrefixes || []).map(p => p.Prefix.slice(base.length, -1)));
    for (const o of r.Contents || [])
      if (o.Key !== base && !o.Key.endsWith('/.keep')) files.push({ key: o.Key, name: o.Key.slice(base.length), size: o.Size, date: o.LastModified });
    t = r.NextContinuationToken;
  } while (t);
  return Response.json({ files, folders });
}
