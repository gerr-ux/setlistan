import { NextResponse } from 'next/server';
import { COOKIE_NAME } from '@/lib/auth';

// Menghapus cookie sesi lalu kembali ke halaman login
export async function GET(request) {
  const res = NextResponse.redirect(new URL('/', request.url));
  res.cookies.delete(COOKIE_NAME);
  return res;
}
