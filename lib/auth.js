// Utilitas JWT. Hanya memakai `jose` agar aman dipakai di Edge (middleware).
import { SignJWT, jwtVerify } from 'jose';

export const COOKIE_NAME = 'sl_session';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari

function getKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('AUTH_SECRET belum diset (minimal 16 karakter).');
  }
  return new TextEncoder().encode(secret);
}

export async function signToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getKey());
}

export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, getKey(), { algorithms: ['HS256'] });
    return payload;
  } catch {
    return null;
  }
}
