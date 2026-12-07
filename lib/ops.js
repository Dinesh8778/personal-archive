import { ListObjectsV2Command, CopyObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { s3, Bucket } from './b2';

const seg = s => { s = s.replace(/[^\w.\- ]/g, '_').trim(); return s && s !== '.' && s !== '..' ? s : null; };

// "public/a/b" -> cleaned key, or null when invalid. First part must be public or private.
export function cleanKey(k = '') {
  const p = String(k).split('/').filter(Boolean).map(seg);
  if (p.includes(null) || !['public', 'private'].includes(p[0])) return null;
  return p.join('/');
}

export async function listAll(Prefix) {
  const out = [];
  let t;
  do {
    const r = await s3.send(new ListObjectsV2Command({ Bucket, Prefix: Prefix || undefined, ContinuationToken: t }));
    out.push(...(r.Contents || []));
    t = r.NextContinuationToken;
  } while (t);
  return out;
}

export async function move(from, to) {
  await s3.send(new CopyObjectCommand({ Bucket, CopySource: encodeURI(`${Bucket}/${from}`), Key: to }));
  await s3.send(new DeleteObjectCommand({ Bucket, Key: from }));
}
export const remove = Key => s3.send(new DeleteObjectCommand({ Bucket, Key }));
