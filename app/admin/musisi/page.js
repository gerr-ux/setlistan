import Link from 'next/link';
import Alert from '@/components/Alert';
import ConfirmButton from '@/components/ConfirmButton';
import { sql } from '@/lib/db';
import { requireAdminPage } from '@/lib/session';
import { createPerformer, deletePerformer } from '@/app/actions/admin';

export default async function MusisiPage({ searchParams }) {
  await requireAdminPage();

  const performers = await sql`
    SELECT p.id, p.nama_penampil, p.genre, p.kota_asal,
           (SELECT COUNT(*)::int FROM gigs g WHERE g.performer_id = p.id) AS jumlah_gig
    FROM performers p ORDER BY p.nama_penampil ASC`;

  return (
    <>
      <div className="page-head">
        <h1>Musisi / Band</h1>
      </div>
      <Alert error={searchParams?.error} ok={searchParams?.ok} />

      <div className="card">
        <h3>Tambah musisi</h3>
        <form action={createPerformer} className="form-grid">
          <label className="field"><span>Nama penampil *</span>
            <input name="nama_penampil" required maxLength={150} /></label>
          <label className="field"><span>Genre</span>
            <input name="genre" maxLength={80} /></label>
          <label className="field"><span>Kota asal</span>
            <input name="kota_asal" maxLength={80} /></label>
          <label className="field wide"><span>Bio singkat</span>
            <textarea name="bio_singkat" rows={3} maxLength={1000} /></label>
          <div className="wide"><button type="submit" className="btn btn-primary">Simpan</button></div>
        </form>
      </div>

      <div className="card">
        <h3>Daftar musisi ({performers.length})</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Nama</th><th>Genre</th><th>Kota</th><th>Gig</th><th /></tr>
            </thead>
            <tbody>
              {performers.length === 0 && <tr><td colSpan={5} className="muted">Belum ada data.</td></tr>}
              {performers.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.nama_penampil}</strong></td>
                  <td>{p.genre || '—'}</td>
                  <td>{p.kota_asal || '—'}</td>
                  <td>{p.jumlah_gig}</td>
                  <td className="actions">
                    <Link href={`/admin/musisi/${p.id}`} className="btn btn-ghost btn-sm">Edit</Link>
                    <form action={deletePerformer}>
                      <input type="hidden" name="id" value={p.id} />
                      <ConfirmButton message={`Hapus "${p.nama_penampil}" beserta seluruh jadwal & setlistnya?`}>
                        Hapus
                      </ConfirmButton>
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
