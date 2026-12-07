// Mengelompokkan baris hasil JOIN gigs + setlists menjadi [{...gig, songs: []}]
export function groupGigs(rows) {
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.id)) {
      map.set(r.id, {
        id: r.id,
        nama_event: r.nama_event,
        tanggal: r.tanggal,
        lokasi_venue: r.lokasi_venue,
        songs: [],
      });
    }
    if (r.song_id) {
      map.get(r.id).songs.push({
        id: r.song_id,
        urutan_lagu: r.urutan_lagu,
        judul_lagu: r.judul_lagu,
        catatan_lagu: r.catatan_lagu,
      });
    }
  }
  return [...map.values()];
}
