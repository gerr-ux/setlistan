import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sql } from '@/lib/db';
import { COOKIE_NAME, SESSION_MAX_AGE, signToken, verifyToken } from '@/lib/auth';

export async function createSession(user) {
  const token = await signToken({ sub: String(user.id), role: user.role });
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
}

export function destroySession() {
  cookies().delete(COOKIE_NAME);
}

// Mengambil user dari token + memastikan akunnya masih ada di database
// (sehingga akun yang dihapus admin langsung tidak berlaku).
export const getCurrentUser = cache(async () => {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  const id = Number(payload?.sub);
  if (!payload || !Number.isInteger(id)) return null;
  const rows = await sql`SELECT id, nama, email, role FROM users WHERE id = ${id}`;
  return rows[0] || null;
});

// /keluar menghapus cookie lalu kembali ke "/" (menghindari loop dengan middleware).
export async function requireUserPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/keluar');
  if (user.role === 'admin') redirect('/admin');
  return user;
}

export async function requireAdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/keluar');
  if (user.role !== 'admin') redirect('/beranda');
  return user;
}

export async function requireAdminAction() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') throw new Error('Tidak diizinkan.');
  return user;
}
