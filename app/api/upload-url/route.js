import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3, Bucket } from '@/lib/b2';

export async function POST(req) {
  const { name, type } = await req.json();
  const key = 'private/' + name.replace(/[^\w.\- ]/g, '_'); // new uploads start private
  const url = await getSignedUrl(
    s3,
    new PutObjectCommand({ Bucket, Key: key, ContentType: type || 'application/octet-stream' }),
    { expiresIn: 600 }
  );
  return Response.json({ url, key });
}
