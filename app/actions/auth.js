'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { sql } from '@/lib/db';
import { createSession, destroySession } from '@/lib/session';
import { EMAIL_RE, field, validateRegister } from '@/lib/validation';

// Hash dummy agar waktu respons tetap mirip saat email tidak ditemukan
const DUMMY_HASH = bcrypt.hashSync('dummy-password-setlistlokal', 10);

export async function loginAction(_prev, formData) {
  const email = field(formData, 'email').toLowerCase();
  const password = typeof formData.get('password') === 'string' ? formData.get('password') : '';

  if (!EMAIL_RE.test(email) || !password) {
    return { error: 'Email dan password wajib diisi dengan benar.', email };
  }

  let user;
  try {
    const rows = await sql`SELECT id, role, password_hash FROM users WHERE email = ${email}`;
    user = rows[0];
    const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !ok) return { error: 'Email atau password salah.', email };
    await createSession(user);
  } catch (err) {
    console.error('login error:', err);
    return { error: 'Terjadi kesalahan server. Coba lagi nanti.', email };
  }

  redirect(user.role === 'admin' ? '/admin' : '/beranda');
}

export async function registerAction(_prev, formData) {
  const values = {
    nama: field(formData, 'nama'),
    email: field(formData, 'email').toLowerCase(),
    password: typeof formData.get('password') === 'string' ? formData.get('password') : '',
    konfirmasi: typeof formData.get('konfirmasi') === 'string' ? formData.get('konfirmasi') : '',
  };
  const keep = { nama: values.nama, email: values.email };

  const invalid = validateRegister(values);
  if (invalid) return { error: invalid, ...keep };

  try {
    const hash = await bcrypt.hash(values.password, 10);
    // role SELALU 'user' dari sisi server — tidak pernah dari input form
    await sql`INSERT INTO users (nama, email, password_hash, role)
              VALUES (${values.nama}, ${values.email}, ${hash}, 'user')`;
  } catch (err) {
    if (err?.code === '23505') return { error: 'Email sudah terdaftar.', ...keep };
    console.error('register error:', err);
    return { error: 'Terjadi kesalahan server. Coba lagi nanti.', ...keep };
  }

  redirect('/?daftar=berhasil');
}

export async function logoutAction() {
  destroySession();
  redirect('/');
}
