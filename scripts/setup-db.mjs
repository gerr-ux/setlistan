// Membuat tabel + mengisi data dummy ke Neon.
// Pakai:  npm run db:setup        (aman diulang, tidak menimpa data)
//         npm run db:reset        (HAPUS semua tabel lalu buat ulang + seed)
import { readFileSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL belum diset. Isi di file .env.local terlebih dahulu.');
  process.exit(1);
}
const sql = neon(url);
// Kompatibel dengan semua versi driver Neon (sql.query tidak ada di 0.10.x)
const run = (text, params = []) =>
  typeof sql.query === 'function' ? sql.query(text, params) : sql(text, params);
const reset = process.argv.includes('--reset');

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@setlistlokal.id').toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin#12345';
const USER_PASSWORD = 'User#12345';

const dayOffset = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

async function main() {
  if (reset) {
    console.log('> Menghapus tabel lama...');
    await run('DROP TABLE IF EXISTS setlists, gigs, performers, users CASCADE');
  }

  console.log('> Membuat skema...');
  const schema = readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => !l.trim().startsWith('--'))
    .join('\n');
  for (const stmt of schema.split(';').map((s) => s.trim()).filter(Boolean)) {
    await run(stmt);
  }

  console.log('> Mengisi akun...');
  const accounts = [
    ['Administrator', ADMIN_EMAIL, ADMIN_PASSWORD, 'admin'],
    ['Budi Santoso', 'budi@example.com', USER_PASSWORD, 'user'],
    ['Sari Wulandari', 'sari@example.com', USER_PASSWORD, 'user'],
  ];
  for (const [nama, email, pass, role] of accounts) {
    const hash = await bcrypt.hash(pass, 10);
    await sql`INSERT INTO users (nama, email, password_hash, role)
              VALUES (${nama}, ${email}, ${hash}, ${role})
              ON CONFLICT (email) DO NOTHING`;
  }

  const [{ n }] = await sql`SELECT COUNT(*)::int AS n FROM performers`;
  if (n > 0) {
    console.log('> Data musisi sudah ada, seed data dummy dilewati.');
  } else {
    console.log('> Mengisi data dummy musisi, gig, dan setlist...');
    const seed = [
      {
        nama: 'Kereta Malam', genre: 'Indie Rock', kota: 'Jakarta',
        bio: 'Kuartet indie rock yang gemar memainkan gitar berisik dan lirik tentang kota. (Data dummy)',
        gigs: [
          { event: 'Malam Skena Kemang', d: -20, venue: 'Rossi Musik, Jakarta Selatan',
            songs: ['Peron Kosong', 'Lampu Merah', 'Tiket Sekali Jalan', 'Gerbong Terakhir', 'Pulang Pagi'] },
          { event: 'Pensi Lintas Sekolah', d: -150, venue: 'GOR Soemantri, Jakarta',
            songs: ['Peron Kosong', 'Stasiun Senja', 'Pulang Pagi'] },
          { event: 'Festival Kota Tua', d: 14, venue: 'Lapangan Kota Tua, Jakarta', songs: [] },
        ],
      },
      {
        nama: 'Langit Sore', genre: 'Indie Pop', kota: 'Bandung',
        bio: 'Duo indie pop dengan aransemen manis dan vokal lembut. (Data dummy)',
        gigs: [
          { event: 'Sore di Dago', d: -7, venue: 'Dago Tea House, Bandung',
            songs: ['Jingga', 'Payung Biru', 'Sepeda Tua', 'Teh Hangat'] },
          { event: 'Bandung Acoustic Night', d: -90, venue: 'Kopi Braga, Bandung',
            songs: ['Jingga', 'Teh Hangat'] },
        ],
      },
      {
        nama: 'Tanah Baru', genre: 'Folk', kota: 'Yogyakarta',
        bio: 'Kolektif folk dengan instrumen akustik dan cerita dari kampung halaman. (Data dummy)',
        gigs: [
          { event: 'Folk Fest Jogja', d: -35, venue: 'Taman Budaya Yogyakarta',
            songs: ['Pematang', 'Surat dari Desa', 'Kidung Hujan', 'Panen Raya', 'Tanah Baru'] },
        ],
      },
      {
        nama: 'Lampu Jalan', genre: 'Pop Alternatif', kota: 'Surabaya',
        bio: 'Band pop alternatif dengan synthesizer hangat. (Data dummy)',
        gigs: [
          { event: 'Surabaya Live Sessions', d: -60, venue: 'Tunjungan Hall, Surabaya',
            songs: ['Neon Pelabuhan', 'Malam Panjang', 'Bayangan Kota'] },
        ],
      },
      {
        nama: 'Nada Pelangi', genre: 'Jazz', kota: 'Bandung',
        bio: 'Ansambel jazz kecil yang rutin tampil di akhir pekan. (Data dummy)',
        gigs: [
          { event: 'Jazz Malam Minggu', d: -3, venue: 'Warung Jazz Braga, Bandung',
            songs: ['Blue Hour', 'Hujan di Braga', 'Improvisasi Senja', 'Terakhir Kali'] },
        ],
      },
    ];

    for (const p of seed) {
      const [row] = await sql`INSERT INTO performers (nama_penampil, genre, kota_asal, bio_singkat)
                              VALUES (${p.nama}, ${p.genre}, ${p.kota}, ${p.bio}) RETURNING id`;
      for (const g of p.gigs) {
        const [gig] = await sql`INSERT INTO gigs (performer_id, nama_event, tanggal_manggung, lokasi_venue)
                                VALUES (${row.id}, ${g.event}, ${dayOffset(g.d)}, ${g.venue}) RETURNING id`;
        for (let i = 0; i < g.songs.length; i++) {
          await sql`INSERT INTO setlists (gig_id, urutan_lagu, judul_lagu)
                    VALUES (${gig.id}, ${i + 1}, ${g.songs[i]})`;
        }
      }
    }
  }

  console.log('\nSelesai. Akun contoh:');
  console.log(`  Admin : ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`  User  : budi@example.com / ${USER_PASSWORD}`);
  console.log('  (segera ganti password admin untuk produksi)');
}

main().catch((err) => {
  console.error('Gagal:', err);
  process.exit(1);
});