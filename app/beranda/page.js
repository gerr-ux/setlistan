import Link from 'next/link';
import Header from '@/components/Header';
import { sql } from '@/lib/db';
import { requireUserPage } from '@/lib/session';
import { escapeLike, toId } from '@/lib/validation';
import { formatTanggal, todayJakarta } from '@/lib/format';
import { groupGigs } from '@/lib/gigs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Beranda — SETLISTLOKAL' };

function Setlist({ songs }) {
  if (!songs.length) return <p className="muted">Setlist belum diinput.</p>;
  return (
    <ol className="setlist">
      {songs.map((s) => (
        <li key={s.id}>
          {s.judul_lagu}
          {s.catatan_lagu && <span className="note"> — {s.catatan_lagu}</span>}
        </li>
      ))}
    </ol>
  );
}

export default async function BerandaPage({ searchParams }) {
  const user = await requireUserPage();

  const q = (typeof searchParams?.q === 'string' ? searchParams.q : '').trim().slice(0, 100);
  const pid = toId(searchParams?.p);
  const today = todayJakarta();
  const like = `%${escapeLike(q)}%`;

  const performers = await sql`
    SELECT p.id, p.nama_penampil, p.genre, p.kota_asal,
      (SELECT MAX(g.tanggal_manggung)::text FROM gigs g
        WHERE g.performer_id = p.id AND g.tanggal_manggung <= ${today}::date) AS last_gig
    FROM performers p
    WHERE p.nama_penampil ILIKE ${like} OR p.genre ILIKE ${like} OR p.kota_asal ILIKE ${like}
    ORDER BY p.nama_penampil ASC
    LIMIT 50`;

  let selected = null;
  let lastGig = null;
  let upcoming = [];
  let history = [];

  if (pid) {
    const found = await sql`SELECT id, nama_penampil, genre, kota_asal, bio_singkat FROM performers WHERE id = ${pid}`;
    selected = found[0] || null;
    if (selected) {
      const rows = await sql`
        SELECT g.id, g.nama_event, g.tanggal_manggung::text AS tanggal, g.lokasi_venue,
               s.id AS song_id, s.urutan_lagu, s.judul_lagu, s.catatan_lagu
        FROM gigs g
        LEFT JOIN setlists s ON s.gig_id = g.id
        WHERE g.performer_id = ${pid}
        ORDER BY g.tanggal_manggung DESC, g.id DESC, s.urutan_lagu ASC, s.id ASC`;
      const gigs = groupGigs(rows);
      const past = gigs.filter((g) => g.tanggal <= today);
      upcoming = gigs.filter((g) => g.tanggal > today).reverse();
      lastGig = past[0] || null;
      history = past.slice(1);
    }
  }

  const linkFor = (id) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    params.set('p', String(id));
    return `/beranda?${params.toString()}`;
  };

  return (
    <>
      <Header user={user} />
      <main className="container page">
        <div className="page-head">
          <h1>Cari Musisi Lokal</h1>
          <p className="muted">Ketik nama band/penyanyi, genre, atau kota asal.</p>
        </div>

        <form method="get" action="/beranda" className="search">
          <input type="search" name="q" defaultValue={q} placeholder="Contoh: Kereta Malam, indie, Bandung…" maxLength={100} />
          <button type="submit" className="btn btn-primary">Cari</button>
          {q && <Link href="/beranda" className="btn btn-ghost">Reset</Link>}
        </form>

        <div className="split">
          <aside className="results">
            <p className="muted small">{performers.length} musisi ditemukan</p>
            {performers.length === 0 && <div className="card muted">Tidak ada musisi yang cocok.</div>}
            {performers.map((p) => (
              <Link
                key={p.id}
                href={linkFor(p.id)}
                className={`result ${selected?.id === p.id ? 'active' : ''}`}
              >
                <strong>{p.nama_penampil}</strong>
                <span className="muted small">
                  {[p.genre, p.kota_asal].filter(Boolean).join(' · ') || '—'}
                </span>
                <span className="small">
                  Last gig: {p.last_gig ? formatTanggal(p.last_gig) : 'belum ada data'}
                </span>
              </Link>
            ))}
          </aside>

          <section className="detail">
            {!pid && (
              <div className="card center muted">
                Pilih musisi di daftar untuk melihat penampilan terakhir dan setlist-nya.
              </div>
            )}
            {pid && !selected && <div className="card muted">Musisi tidak ditemukan.</div>}

            {selected && (
              <>
                <div className="card">
                  <h2>{selected.nama_penampil}</h2>
                  <p className="muted">
                    {[selected.genre, selected.kota_asal].filter(Boolean).join(' · ')}
                  </p>
                  {selected.bio_singkat && <p>{selected.bio_singkat}</p>}
                </div>

                <div className="card highlight">
                  <span className="badge">Last gig</span>
                  {lastGig ? (
                    <>
                      <h3>{lastGig.nama_event}</h3>
                      <p className="meta">
                        <span>📅 {formatTanggal(lastGig.tanggal)}</span>
                        <span>📍 {lastGig.lokasi_venue}</span>
                      </p>
                      <h4>Setlist</h4>
                      <Setlist songs={lastGig.songs} />
                    </>
                  ) : (
                    <p className="muted">Belum ada riwayat penampilan untuk musisi ini.</p>
                  )}
                </div>

                {upcoming.length > 0 && (
                  <div className="card">
                    <h3>Jadwal mendatang</h3>
                    <ul className="plain">
                      {upcoming.map((g) => (
                        <li key={g.id}>
                          <strong>{g.nama_event}</strong>
                          <span className="muted"> — {formatTanggal(g.tanggal)} · {g.lokasi_venue}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {history.length > 0 && (
                  <div className="card">
                    <h3>Riwayat penampilan sebelumnya</h3>
                    {history.map((g) => (
                      <details key={g.id} className="history-item">
                        <summary>
                          <strong>{g.nama_event}</strong>
                          <span className="muted"> — {formatTanggal(g.tanggal)} · {g.lokasi_venue}</span>
                        </summary>
                        <Setlist songs={g.songs} />
                      </details>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
