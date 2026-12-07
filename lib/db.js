import { neon } from '@neondatabase/serverless';

let client;

// Koneksi dibuat saat pertama dipakai (bukan saat module di-import)
// supaya `next build` tidak gagal bila DATABASE_URL belum tersedia.
function getClient() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL belum diset.');
    client = neon(url);
  }
  return client;
}

// Pemakaian: await sql`SELECT * FROM users WHERE id = ${id}`
export function sql(strings, ...values) {
  return getClient()(strings, ...values);
}

// Pemakaian: await sql.query('SELECT ... WHERE id = $1', [id])
sql.query = (text, params = []) => {
  const c = getClient();
  // 0.10.x: c(text, params) | 1.x: c.query(text, params)
  return typeof c.query === 'function' ? c.query(text, params) : c(text, params);
};