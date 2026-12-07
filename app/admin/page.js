import Link from 'next/link';
import { sql } from '@/lib/db';
import { requireAdminPage } from '@/lib/session';
import { formatTanggal } from '@/lib/format';

export default async function AdminHome() {
  await requireAdminPage();

  const [stats] = await sql`
    SELECT
      (SELECT COUNT(*)::int FROM performers) AS performers,
      (SELECT COUNT(*)::int FROM gigs) AS gigs,
      (SELECT COUNT(*)::int FROM setlists) AS songs,
      (SELECT COUNT(*)::int FROM users WHERE role = 'user') AS users`;

  const latest = await sql`
    SELECT g.id, g.nama_event, g.tanggal_manggung::text AS tanggal, p.nama_penampil
    FROM gigs g JOIN performers p ON p.id = g.performer_id
    ORDER BY g.tanggal_manggung DESC, g.id DESC LIMIT 5`;

  const cards = [
    { label: 'Musisi', value: stats.performers, href: '/admin/musisi' },
    { label: 'Jadwal manggung', value: stats.gigs, href: '/admin/gigs' },
    { label: 'Lagu di setlist', value: stats.songs, href: '/admin/gigs' },
    { label: 'Akun user', value: stats.users, href: '/admin/users' },
  ];

  return (
    <>
      <div className="page-head">
        <h1>Dashboard Admin</h1>
        <p className="muted">Kelola musisi, jadwal manggung, setlist, dan akun pengguna.</p>
      </div>

      <div className="stats">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="card stat">
            <strong>{c.value}</strong>
            <span className="muted">{c.label}</span>
          </Link>
        ))}
      </div>

      <div className="card">
        <h3>Jadwal terbaru</h3>
        {latest.length === 0 ? (
          <p className="muted">Belum ada jadwal.</p>
        ) : (
          <ul className="plain">
            {latest.map((g) => (
              <li key={g.id}>
                <Link href={`/admin/gigs/${g.id}`}><strong>{g.nama_penampil}</strong> — {g.nama_event}</Link>
                <span className="muted"> · {formatTanggal(g.tanggal)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
