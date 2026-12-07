export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Ambil field teks dari FormData (selalu string, sudah di-trim)
export function field(formData, key) {
  const v = formData.get(key);
  return typeof v === 'string' ? v.trim() : '';
}

// Ubah ke id integer positif, atau null bila tidak valid
export function toId(value) {
  const s = Array.isArray(value) ? value[0] : value;
  if (typeof s !== 'string' || !/^\d{1,9}$/.test(s)) return null;
  const n = Number(s);
  return n > 0 ? n : null;
}

export function isValidDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function escapeLike(s) {
  return s.replace(/[\\%_]/g, '\\$&');
}

export function validateRegister({ nama, email, password, konfirmasi }) {
  if (nama.length < 2 || nama.length > 100) return 'Nama harus 2–100 karakter.';
  if (!EMAIL_RE.test(email) || email.length > 255) return 'Format email tidak valid.';
  if (password.length < 8) return 'Password minimal 8 karakter.';
  if (password.length > 72) return 'Password maksimal 72 karakter.';
  if (password !== konfirmasi) return 'Konfirmasi password tidak sama.';
  return null;
}
