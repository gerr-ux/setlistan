'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireAdminAction } from '@/lib/session';
import { field, toId, isValidDate } from '@/lib/validation';

function back(path, type, message) {
  redirect(`${path}?${type}=${encodeURIComponent(message)}`);
}

function refresh() {
  revalidatePath('/', 'layout');
}

/* ----------------------------- MUSISI ----------------------------- */

function readPerformer(formData) {
  const data = {
    nama: field(formData, 'nama_penampil'),
    genre: field(formData, 'genre'),
    kota: field(formData, 'kota_asal'),
    bio: field(formData, 'bio_singkat'),
  };
  let error = null;
  if (data.nama.length < 2 || data.nama.length > 150) error = 'Nama musisi harus 2–150 karakter.';
  else if (data.genre.length > 80) error = 'Genre maksimal 80 karakter.';
  else if (data.kota.length > 80) error = 'Kota asal maksimal 80 karakter.';
  else if (data.bio.length > 1000) error = 'Bio maksimal 1000 karakter.';
  return { data, error };
}

export async function createPerformer(formData) {
  await requireAdminAction();
  const { data, error } = readPerformer(formData);
  if (error) return back('/admin/musisi', 'error', error);

  await sql`INSERT INTO performers (nama_penampil, genre, kota_asal, bio_singkat)
            VALUES (${data.nama}, ${data.genre || null}, ${data.kota || null}, ${data.bio || null})`;
  refresh();
  back('/admin/musisi', 'ok', 'Musisi berhasil ditambahkan.');
}

export async function updatePerformer(formData) {
  await requireAdminAction();
  const id = toId(field(formData, 'id'));
  if (!id) return back('/admin/musisi', 'error', 'ID musisi tidak valid.');
  const path = `/admin/musisi/${id}`;
  const { data, error } = readPerformer(formData);
  if (error) return back(path, 'error', error);

  await sql`UPDATE performers
            SET nama_penampil = ${data.nama}, genre = ${data.genre || null},
                kota_asal = ${data.kota || null}, bio_singkat = ${data.bio || null}
            WHERE id = ${id}`;
  refresh();
  back(path, 'ok', 'Data musisi diperbarui.');
}

export async function deletePerformer(formData) {
  await requireAdminAction();
  const id = toId(field(formData, 'id'));
  if (!id) return back('/admin/musisi', 'error', 'ID musisi tidak valid.');
  await sql`DELETE FROM performers WHERE id = ${id}`;
  refresh();
  back('/admin/musisi', 'ok', 'Musisi beserta jadwal & setlistnya dihapus.');
}

/* ------------------------------ GIGS ------------------------------ */

function readGig(formData) {
  const data = {
    performerId: toId(field(formData, 'performer_id')),
    event: field(formData, 'nama_event'),
    tanggal: field(formData, 'tanggal_manggung'),
    venue: field(formData, 'lokasi_venue'),
  };
  let error = null;
  if (!data.performerId) error = 'Pilih musisi terlebih dahulu.';
  else if (data.event.length < 2 || data.event.length > 200) error = 'Nama event harus 2–200 karakter.';
  else if (!isValidDate(data.tanggal)) error = 'Tanggal manggung tidak valid.';
  else if (data.venue.length < 2 || data.venue.length > 200) error = 'Lokasi/venue harus 2–200 karakter.';
  return { data, error };
}

export async function createGig(formData) {
  await requireAdminAction();
  const { data, error } = readGig(formData);
  if (error) return back('/admin/gigs', 'error', error);

  let newId;
  try {
    const rows = await sql`INSERT INTO gigs (performer_id, nama_event, tanggal_manggung, lokasi_venue)
                           VALUES (${data.performerId}, ${data.event}, ${data.tanggal}, ${data.venue})
                           RETURNING id`;
    newId = rows[0].id;
  } catch (err) {
    if (err?.code === '23503') return back('/admin/gigs', 'error', 'Musisi tidak ditemukan.');
    throw err;
  }
  refresh();
  back(`/admin/gigs/${newId}`, 'ok', 'Jadwal dibuat. Silakan isi setlist lagu.');
}

export async function updateGig(formData) {
  await requireAdminAction();
  const id = toId(field(formData, 'id'));
  if (!id) return back('/admin/gigs', 'error', 'ID jadwal tidak valid.');
  const path = `/admin/gigs/${id}`;
  const { data, error } = readGig(formData);
  if (error) return back(path, 'error', error);

  try {
    await sql`UPDATE gigs
              SET performer_id = ${data.performerId}, nama_event = ${data.event},
                  tanggal_manggung = ${data.tanggal}, lokasi_venue = ${data.venue}
              WHERE id = ${id}`;
  } catch (err) {
    if (err?.code === '23503') return back(path, 'error', 'Musisi tidak ditemukan.');
    throw err;
  }
  refresh();
  back(path, 'ok', 'Jadwal diperbarui.');
}

export async function deleteGig(formData) {
  await requireAdminAction();
  const id = toId(field(formData, 'id'));
  if (!id) return back('/admin/gigs', 'error', 'ID jadwal tidak valid.');
  await sql`DELETE FROM gigs WHERE id = ${id}`;
  refresh();
  back('/admin/gigs', 'ok', 'Jadwal beserta setlistnya dihapus.');
}

/* ----------------------------- SETLIST ---------------------------- */

export async function addSong(formData) {
  await requireAdminAction();
  const gigId = toId(field(formData, 'gig_id'));
  if (!gigId) return back('/admin/gigs', 'error', 'ID jadwal tidak valid.');
  const path = `/admin/gigs/${gigId}`;
  const judul = field(formData, 'judul_lagu');
  const catatan = field(formData, 'catatan_lagu');
  if (judul.length < 1 || judul.length > 200) return back(path, 'error', 'Judul lagu harus 1–200 karakter.');
  if (catatan.length > 500) return back(path, 'error', 'Catatan maksimal 500 karakter.');

  await sql`INSERT INTO setlists (gig_id, urutan_lagu, judul_lagu, catatan_lagu)
            SELECT ${gigId}::int, COALESCE(MAX(urutan_lagu), 0) + 1, ${judul}::text, ${catatan || null}::text
            FROM setlists WHERE gig_id = ${gigId}`;
  refresh();
  back(path, 'ok', 'Lagu ditambahkan.');
}

export async function addSongsBulk(formData) {
  await requireAdminAction();
  const gigId = toId(field(formData, 'gig_id'));
  if (!gigId) return back('/admin/gigs', 'error', 'ID jadwal tidak valid.');
  const path = `/admin/gigs/${gigId}`;
  const raw = typeof formData.get('daftar_lagu') === 'string' ? formData.get('daftar_lagu') : '';
  const titles = raw.split('\n').map((t) => t.trim()).filter(Boolean);

  if (titles.length === 0) return back(path, 'error', 'Daftar lagu masih kosong.');
  if (titles.length > 100) return back(path, 'error', 'Maksimal 100 lagu sekali input.');
  if (titles.some((t) => t.length > 200)) return back(path, 'error', 'Judul lagu maksimal 200 karakter.');

  const [{ m }] = await sql`SELECT COALESCE(MAX(urutan_lagu), 0)::int AS m FROM setlists WHERE gig_id = ${gigId}`;
  const params = [gigId];
  const tuples = titles.map((t, i) => {
    params.push(m + i + 1, t);
    return `($1, $${params.length - 1}, $${params.length})`;
  });
  try {
    await sql.query(
      `INSERT INTO setlists (gig_id, urutan_lagu, judul_lagu) VALUES ${tuples.join(', ')}`,
      params
    );
  } catch (err) {
    if (err?.code === '23503') return back('/admin/gigs', 'error', 'Jadwal tidak ditemukan.');
    throw err;
  }
  refresh();
  back(path, 'ok', `${titles.length} lagu ditambahkan.`);
}

export async function updateSong(formData) {
  await requireAdminAction();
  const id = toId(field(formData, 'id'));
  const gigId = toId(field(formData, 'gig_id'));
  if (!id || !gigId) return back('/admin/gigs', 'error', 'Data lagu tidak valid.');
  const path = `/admin/gigs/${gigId}`;
  const urutan = Number(field(formData, 'urutan_lagu'));
  const judul = field(formData, 'judul_lagu');
  const catatan = field(formData, 'catatan_lagu');
  if (!Number.isInteger(urutan) || urutan < 1 || urutan > 999) return back(path, 'error', 'Urutan harus angka 1–999.');
  if (judul.length < 1 || judul.length > 200) return back(path, 'error', 'Judul lagu harus 1–200 karakter.');
  if (catatan.length > 500) return back(path, 'error', 'Catatan maksimal 500 karakter.');

  await sql`UPDATE setlists
            SET urutan_lagu = ${urutan}, judul_lagu = ${judul}, catatan_lagu = ${catatan || null}
            WHERE id = ${id} AND gig_id = ${gigId}`;
  refresh();
  back(path, 'ok', 'Lagu diperbarui.');
}

export async function deleteSong(formData) {
  await requireAdminAction();
  const id = toId(field(formData, 'id'));
  const gigId = toId(field(formData, 'gig_id'));
  if (!id || !gigId) return back('/admin/gigs', 'error', 'Data lagu tidak valid.');
  await sql`DELETE FROM setlists WHERE id = ${id} AND gig_id = ${gigId}`;
  refresh();
  back(`/admin/gigs/${gigId}`, 'ok', 'Lagu dihapus.');
}

/* ------------------------------ USERS ----------------------------- */

export async function deleteUser(formData) {
  await requireAdminAction();
  const id = toId(field(formData, 'id'));
  if (!id) return back('/admin/users', 'error', 'ID user tidak valid.');
  // Hanya akun ber-role 'user' yang bisa dihapus (admin tidak bisa menghapus admin)
  await sql`DELETE FROM users WHERE id = ${id} AND role = 'user'`;
  refresh();
  back('/admin/users', 'ok', 'Akun user dihapus.');
}
