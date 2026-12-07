import Link from 'next/link';
import { notFound } from 'next/navigation';
import Alert from '@/components/Alert';
import ConfirmButton from '@/components/ConfirmButton';
import { sql } from '@/lib/db';
import { requireAdminPage } from '@/lib/session';
import { toId } from '@/lib/validation';
import { addSong, addSongsBulk, deleteSong, updateGig, updateSong } from '@/app/actions/admin';

export default async function EditGigPage({ params, searchParams }) {
  await requireAdminPage();
  const id = toId(params.id);
  if (!id) notFound();

  const gigRows = await sql`
    SELECT id, performer_id, nama_event, tanggal_manggung::text AS tanggal, lokasi_venue
    FROM gigs WHERE id = ${id}`;
  const gig = gigRows[0];
  if (!gig) notFound();

  const performers = await sql`SELECT id, nama_penampil FROM performers ORDER BY nama_penampil ASC`;
  const songs = await sql`
    SELECT id, urutan_lagu, judul_lagu, catatan_lagu
    FROM setlists WHERE gig_id = ${id} ORDER BY urutan_lagu ASC, id ASC`;

  return (
    <>
      <div className="page-head">
        <Link href="/admin/gigs" className="muted small">← Kembali ke daftar jadwal</Link>
        <h1>{gig.nama_event}</h1>
      </div>
      <Alert error={searchParams?.error} ok={searchParams?.ok} />

      <div className="card">
        <h3>Detail jadwal</h3>
        <form action={updateGig} className="form-grid">
          <input type="hidden" name="id" value={gig.id} />
          <label className="field"><span>Musisi *</span>
            <select name="performer_id" required defaultValue={String(gig.performer_id)}>
              {performers.map((p) => <option key={p.id} value={p.id}>{p.nama_penampil}</option>)}
            </select></label>
          <label className="field"><span>Nama event *</span>
            <input name="nama_event" defaultValue={gig.nama_event} required maxLength={200} /></label>
          <label className="field"><span>Tanggal manggung *</span>
            <input type="date" name="tanggal_manggung" defaultValue={gig.tanggal} required /></label>
          <label className="field"><span>Lokasi / venue *</span>
            <input name="lokasi_venue" defaultValue={gig.lokasi_venue} required maxLength={200} /></label>
          <div className="wide"><button type="submit" className="btn btn-primary">Simpan perubahan</button></div>
        </form>
      </div>

      <div className="card">
        <h3>Setlist ({songs.length} lagu)</h3>
        {songs.length === 0 && <p className="muted">Belum ada lagu. Tambahkan di bawah.</p>}

        {songs.map((s) => (
          <form key={s.id} action={updateSong} className="song-row">
            <input type="hidden" name="id" value={s.id} />
            <input type="hidden" name="gig_id" value={gig.id} />
            <input type="number" name="urutan_lagu" defaultValue={s.urutan_lagu} min={1} max={999} aria-label="Urutan" className="song-order" />
            <input name="judul_lagu" defaultValue={s.judul_lagu} maxLength={200} required aria-label="Judul lagu" className="song-title" />
            <input name="catatan_lagu" defaultValue={s.catatan_lagu || ''} maxLength={500} placeholder="Catatan (opsional)" aria-label="Catatan" className="song-note" />
            <button type="submit" className="btn btn-ghost btn-sm">Simpan</button>
            <ConfirmButton formAction={deleteSong} message={`Hapus lagu "${s.judul_lagu}"?`}>Hapus</ConfirmButton>
          </form>
        ))}
      </div>

      <div className="split-2">
        <div className="card">
          <h3>Tambah satu lagu</h3>
          <form action={addSong} className="stack">
            <input type="hidden" name="gig_id" value={gig.id} />
            <label className="field"><span>Judul lagu *</span>
              <input name="judul_lagu" required maxLength={200} /></label>
            <label className="field"><span>Catatan</span>
              <input name="catatan_lagu" maxLength={500} placeholder="mis. intro panjang, akustik" /></label>
            <div><button type="submit" className="btn btn-primary">Tambah lagu</button></div>
          </form>
        </div>

        <div className="card">
          <h3>Tambah banyak lagu sekaligus</h3>
          <form action={addSongsBulk} className="stack">
            <input type="hidden" name="gig_id" value={gig.id} />
            <label className="field"><span>Satu judul lagu per baris</span>
              <textarea name="daftar_lagu" rows={6} placeholder={'Lagu pertama\nLagu kedua\nLagu ketiga'} /></label>
            <div><button type="submit" className="btn btn-primary">Tambah semua</button></div>
          </form>
        </div>
      </div>
    </>
  );
}
