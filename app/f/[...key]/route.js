import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3, Bucket } from '@/lib/b2';
import { verify } from '@/lib/auth';
import { authed } from '@/lib/session';

export async function GET(req, { params }) {
  const key = (await params).key.map(decodeURIComponent).join('/');
  const q = new URL(req.url).searchParams;
  if (!/^(public|private)\//.test(key)) return new Response('Not found', { status: 404 });

  if (key.startsWith('private/')) {
    const share = await verify(q.get('t') || '');
    if (!(await authed()) && share?.k !== key) return new Response('Forbidden', { status: 403 });
  }
  const url = await getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket, Key: key, ResponseContentDisposition: q.has('inline') ? 'inline' : 'attachment' }),
    { expiresIn: 60 }
  );
  return Response.redirect(url, 302);
}
