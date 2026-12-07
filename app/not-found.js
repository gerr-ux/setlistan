import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="container narrow" style={{ paddingTop: '4rem' }}>
      <div className="card center">
        <h1>404</h1>
        <p className="muted">Halaman yang kamu cari tidak ditemukan.</p>
        <Link href="/" className="btn btn-primary">Kembali ke awal</Link>
      </div>
    </main>
  );
}
