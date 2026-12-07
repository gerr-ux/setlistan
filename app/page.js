import LoginForm from '@/components/LoginForm';

export default function LandingPage({ searchParams }) {
  const baruDaftar = searchParams?.daftar === 'berhasil';

  return (
    <main className="landing">
      <section className="landing-hero">
        <p className="eyebrow">Skena musik lokal, terdokumentasi</p>
        <h1 className="hero-title">
          SETLIST<span>LOKAL</span>
        </h1>
        <p className="hero-text">
          Cari band atau penyanyi lokal favoritmu, lihat kapan terakhir kali mereka manggung,
          di mana, dan lagu apa saja yang mereka bawakan di panggung.
        </p>
        <ul className="hero-points">
          <li>Penampilan terakhir (last gig) tiap musisi</li>
          <li>Riwayat event &amp; venue</li>
          <li>Daftar lagu lengkap per penampilan</li>
        </ul>
      </section>

      <section className="landing-card card">
        <h2>Masuk</h2>
        <p className="muted">Gunakan akun User atau Admin.</p>
        {baruDaftar && (
          <div className="alert alert-ok" role="status">
            Pendaftaran berhasil! Silakan masuk dengan akun barumu.
          </div>
        )}
        <LoginForm />
      </section>
    </main>
  );
}
