// Tanggal dari database dikirim sebagai string 'YYYY-MM-DD' (via ::text)
export function formatTanggal(str) {
  if (!str) return '-';
  const [y, m, d] = String(str).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}

export function formatWaktu(value) {
  return new Date(value).toLocaleString('id-ID', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta',
  });
}

// 'YYYY-MM-DD' untuk hari ini di zona Asia/Jakarta
export function todayJakarta() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
}
