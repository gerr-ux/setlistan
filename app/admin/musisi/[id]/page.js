import Link from 'next/link';
import { notFound } from 'next/navigation';
import Alert from '@/components/Alert';
import { sql } from '@/lib/db';
import { requireAdminPage } from '@/lib/session';
import { toId } from '@/lib/validation';
import { updatePerformer } from '@/app/actions/admin';

export default async function EditMusisiPage({ params, searchParams }) {
  await requireAdminPage();
  const id = toId(params.id);
  if (!id) notFound();

  const rows = await sql`SELECT id, nama_penampil, genre, kota_asal, bio_singkat FROM performers WHERE id = ${id}`;
  const p = rows[0];
  if (!p) notFound();

  return (
    <>
      <div className="page-head">
        <Link href="/admin/musisi" className="muted small">← Kembali ke daftar musisi</Link>
        <h1>Edit: {p.nama_penampil}</h1>
      </div>
      <Alert error={searchParams?.error} ok={searchParams?.ok} />

      <div className="card">
        <form action={updatePerformer} className="form-grid">
          <input type="hidden" name="id" value={p.id} />
          <label className="field"><span>Nama penampil *</span>
            <input name="nama_penampil" defaultValue={p.nama_penampil} required maxLength={150} /></label>
          <label className="field"><span>Genre</span>
            <input name="genre" defaultValue={p.genre || ''} maxLength={80} /></label>
          <label className="field"><span>Kota asal</span>
            <input name="kota_asal" defaultValue={p.kota_asal || ''} maxLength={80} /></label>
          <label className="field wide"><span>Bio singkat</span>
            <textarea name="bio_singkat" rows={4} defaultValue={p.bio_singkat || ''} maxLength={1000} /></label>
          <div className="wide"><button type="submit" className="btn btn-primary">Simpan perubahan</button></div>
        </form>
      </div>
    </>
  );
}
