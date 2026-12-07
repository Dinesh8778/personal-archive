import { ListObjectsV2Command } from '@aws-sdk/client-s3';
import { s3, Bucket } from '@/lib/b2';

export async function GET() {
  const out = [];
  let token;
  do {
    const r = await s3.send(new ListObjectsV2Command({ Bucket, ContinuationToken: token }));
    for (const o of r.Contents || []) out.push({ key: o.Key, size: o.Size, date: o.LastModified });
    token = r.NextContinuationToken;
  } while (token);
  return Response.json(out);
}
