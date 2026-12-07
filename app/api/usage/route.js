import { listAll } from '@/lib/ops';
import { kind } from '@/lib/types';
export const dynamic = 'force-dynamic';

let cache = { t: 0, v: null }; // short cache so visitors cannot hammer the bucket listing

// Total size plus a split by file type. Visible to everyone, no names or paths.
export async function GET(req) {
  const fresh = new URL(req.url).searchParams.has('fresh');
  if (!fresh && cache.v && Date.now() - cache.t < 30000) return Response.json(cache.v);
  const types = { images: 0, docs: 0, archives: 0, media: 0, other: 0 };
  let total = 0;
  for (const o of await listAll('')) { total += o.Size; types[kind(o.Key).cat] += o.Size; }
  cache = { t: Date.now(), v: { total, types } };
  return Response.json(cache.v);
}
