import { NextResponse } from 'next/server';
import { COOKIE_NAME, verifyToken } from '@/lib/auth';

// Proteksi rute berbasis role:
//  /            & /register  -> hanya untuk yang belum login (yang sudah login dialihkan)
//  /beranda/*                -> role 'user'
//  /admin/*                  -> role 'admin'
export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifyToken(token) : null;
  const go = (path) => NextResponse.redirect(new URL(path, request.url));

  const home = session ? (session.role === 'admin' ? '/admin' : '/beranda') : null;

  if (pathname === '/' || pathname === '/register') {
    return home ? go(home) : NextResponse.next();
  }

  if (pathname.startsWith('/admin')) {
    if (!session) return go('/');
    if (session.role !== 'admin') return go('/beranda');
  }

  if (pathname.startsWith('/beranda')) {
    if (!session) return go('/');
    if (session.role === 'admin') return go('/admin');
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/register', '/beranda/:path*', '/admin/:path*'],
};
