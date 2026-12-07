import { NextResponse } from 'next/server';
import { verify } from './lib/auth';

export async function middleware(req) {
  const t = req.cookies.get('s')?.value;
  if (t && (await verify(t))) return NextResponse.next();
  if (req.nextUrl.pathname.startsWith('/api')) return new NextResponse('Unauthorized', { status: 401 });
  return NextResponse.redirect(new URL('/login', req.url));
}

export const config = { matcher: ['/dashboard/:path*', '/api/files/:path*', '/api/upload-url'] };
