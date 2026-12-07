# SETLISTLOKAL

Aplikasi web pencari setlist dan riwayat penampilan musisi lokal berbasis cloud.
**Stack:** Next.js 14 (App Router) · Neon PostgreSQL · GitHub · Vercel

## Fitur

| Aktor | Akses |
|-------|-------|
| **User** (`role: user`) | Daftar (`/register`), login (`/`), cari musisi di `/beranda`, lihat *last gig* (event, tanggal, venue), setlist, jadwal mendatang & riwayat. **Read-only.** |
| **Admin** (`role: admin`) | Login di `/` → otomatis ke `/admin`. CRUD musisi, jadwal manggung, setlist lagu; lihat & hapus akun user. |

**Proteksi rute** (`middleware.js` + pengecekan ulang di server tiap halaman & action):
`/` & `/register` hanya untuk yang belum login · `/beranda` untuk user · `/admin/*` untuk admin.

**Keamanan:** password di-hash bcrypt, sesi JWT di cookie `httpOnly`, query terparameter (anti SQL injection), validasi input di server, role selalu ditetapkan server (tidak dari form), akun yang dihapus langsung tidak berlaku.

> *Last gig* = penampilan dengan tanggal terbaru yang **belum melewati hari ini** (zona Asia/Jakarta). Jadwal di masa depan tampil terpisah sebagai "Jadwal mendatang".

## Struktur

```
app/
  page.js                 Landing Page Login (/)
  register/page.js        Daftar User
  beranda/page.js         Katalog setlist (user)
  admin/                  Dashboard admin (ringkasan, musisi, gigs+setlist, users)
  actions/auth.js         Login / register / logout
  actions/admin.js        Seluruh aksi CRUD admin
  keluar/route.js         Hapus cookie sesi
components/               Header, form, tombol
lib/                      db (Neon), auth (JWT), session, validation, format
middleware.js             Proteksi rute berbasis role
db/schema.sql             Skema tabel
scripts/setup-db.mjs      Buat tabel + data dummy
```

## Menjalankan lokal

Butuh Node.js 20+.

1. Buat project di [neon.tech](https://neon.tech), salin **connection string** (pooled).
2. `npm install`
3. `cp .env.example .env.local`, lalu isi `DATABASE_URL` dan `AUTH_SECRET`
   (buat secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
4. `npm run db:setup` — membuat tabel + data dummy (aman diulang; `npm run db:reset` untuk mulai dari nol).
5. `npm run dev` → http://localhost:3000

**Akun contoh (hasil seed):**

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@setlistlokal.id` | `Admin#12345` |
| User | `budi@example.com` | `User#12345` |

Ganti password admin sebelum dipakai publik: set `ADMIN_EMAIL` / `ADMIN_PASSWORD` di `.env.local` sebelum menjalankan `npm run db:setup` pertama kali (atau `db:reset`).

## Push ke GitHub & deploy ke Vercel

```bash
git init
git add .
git commit -m "SETLISTLOKAL: initial commit"
git branch -M main
git remote add origin https://github.com/USERNAME/setlistlokal.git
git push -u origin main
```

1. Di [vercel.com](https://vercel.com) → **Add New → Project** → import repository tersebut.
2. Di **Environment Variables** tambahkan:
   - `DATABASE_URL` — connection string Neon
   - `AUTH_SECRET` — string acak minimal 32 karakter
3. **Deploy.** Setiap `git push` ke `main` otomatis ter-deploy.

Database cukup di-setup **sekali** dari komputer lokal (`npm run db:setup`) ke database Neon yang sama dengan yang dipakai Vercel.

## Pengembangan lanjutan (saran)

- Rate limiting pada login/register (mis. Upstash Ratelimit).
- Paginasi bila data musisi/gig sudah ratusan.
- Fitur ganti password dan reset password via email.
