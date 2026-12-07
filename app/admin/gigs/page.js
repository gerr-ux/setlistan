import Link from 'next/link';
import Alert from '@/components/Alert';
import ConfirmButton from '@/components/ConfirmButton';
import { sql } from '@/lib/db';
import { requireAdminPage } from '@/lib/session';
import { formatTanggal } from '@/lib/format';
import { createGig, deleteGig } from '@/app/actions/admin';

export default async function GigsPage({ searchParams }) {
  await requireAdminPage();

  const performers = await sql`SELECT id, nama_penampil FROM performers ORDER BY nama_penampil ASC`;
  const gigs = await sql`
    SELECT g.id, g.nama_event, g.tanggal_manggung::text AS tanggal, g.lokasi_venue, p.nama_penampil,
           (SELECT COUNT(*)::int FROM setlists s WHERE s.gig_id = g.id) AS jumlah_lagu
    FROM gigs g JOIN performers p ON p.id = g.performer_id
    ORDER BY g.tanggal_manggung DESC, g.id DESC LIMIT 200`;

  return (
    <>
      <div className="page-head">
        <h1>Jadwal Manggung &amp; Setlist</h1>
      </div>
      <Alert error={searchParams?.error} ok={searchParams?.ok} />

      <div className="card">
        <h3>Tambah jadwal manggung</h3>
        {performers.length === 0 ? (
          <p className="muted">Tambahkan musisi terlebih dahulu di menu <Link href="/admin/musisi">Musisi</Link>.</p>
        ) : (
          <form action={createGig} className="form-grid">
            <label className="field"><span>Musisi *</span>
              <select name="performer_id" required defaultValue="">
                <option value="" disabled>Pilih musisi…</option>
                {performers.map((p) => <option key={p.id} value={p.id}>{p.nama_penampil}</option>)}
              </select></label>
            <label className="field"><span>Nama event *</span>
              <input name="nama_event" required maxLength={200} /></label>
            <label className="field"><span>Tanggal manggung *</span>
              <input type="date" name="tanggal_manggung" required /></label>
            <label className="field"><span>Lokasi / venue *</span>
              <input name="lokasi_venue" required maxLength={200} /></label>
            <div className="wide"><button type="submit" className="btn btn-primary">Simpan &amp; isi setlist</button></div>
          </form>
        )}
      </div>

      <div className="card">
        <h3>Daftar jadwal ({gigs.length})</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Tanggal</th><th>Musisi</th><th>Event</th><th>Venue</th><th>Lagu</th><th /></tr>
            </thead>
            <tbody>
              {gigs.length === 0 && <tr><td colSpan={6} className="muted">Belum ada jadwal.</td></tr>}
              {gigs.map((g) => (
                <tr key={g.id}>
                  <td>{formatTanggal(g.tanggal)}</td>
                  <td><strong>{g.nama_penampil}</strong></td>
                  <td>{g.nama_event}</td>
                  <td>{g.lokasi_venue}</td>
                  <td>{g.jumlah_lagu}</td>
                  <td className="actions">
                    <Link href={`/admin/gigs/${g.id}`} className="btn btn-ghost btn-sm">Edit / Setlist</Link>
                    <form action={deleteGig}>
                      <input type="hidden" name="id" value={g.id} />
                      <ConfirmButton message={`Hapus jadwal "${g.nama_event}" beserta setlistnya?`}>Hapus</ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
