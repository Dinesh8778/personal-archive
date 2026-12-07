import { CopyObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { s3, Bucket } from '@/lib/b2';
import { sign } from '@/lib/auth';

export async function POST(req) {
  const { action, key, hours = 24 } = await req.json();
  if (!/^(public|private)\//.test(key)) return Response.json({ error: 'bad key' }, { status: 400 });

  if (action === 'delete') {
    await s3.send(new DeleteObjectCommand({ Bucket, Key: key }));
    return Response.json({ ok: true });
  }
  if (action === 'toggle') {
    const to = key.startsWith('public/') ? 'private/' : 'public/';
    const newKey = to + key.split('/').slice(1).join('/');
    await s3.send(new CopyObjectCommand({ Bucket, CopySource: encodeURI(`${Bucket}/${key}`), Key: newKey }));
    await s3.send(new DeleteObjectCommand({ Bucket, Key: key }));
    return Response.json({ ok: true, key: newKey });
  }
  if (action === 'share') {
    const t = await sign({ k: key }, hours * 3600);
    const origin = new URL(req.url).origin;
    return Response.json({ link: `${origin}/f/${key}?t=${t}` });
  }
  return Response.json({ error: 'unknown action' }, { status: 400 });
}
