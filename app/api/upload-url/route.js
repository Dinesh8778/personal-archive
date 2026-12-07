import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3, Bucket } from '@/lib/b2';
import { cleanKey } from '@/lib/ops';
import { authed } from '@/lib/session';

export async function POST(req) {
  if (!(await authed())) return new Response('Unauthorized', { status: 401 });
  const { space, path = '', name, type } = await req.json();
  const key = cleanKey(`${space}/${path}/${name}`);
  if (!key) return Response.json({ error: 'Invalid name' }, { status: 400 });
  const url = await getSignedUrl(s3, new PutObjectCommand({ Bucket, Key: key, ContentType: type || 'application/octet-stream' }), { expiresIn: 600 });
  return Response.json({ url });
}
