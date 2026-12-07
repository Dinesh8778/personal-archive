import { authed } from '@/lib/session';
export const dynamic = 'force-dynamic';
export async function GET() { return Response.json({ authed: await authed() }); }
