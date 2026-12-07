import RegisterForm from '@/components/RegisterForm';

export const metadata = { title: 'Daftar — SETLISTLOKAL' };

export default function RegisterPage() {
  return (
    <main className="landing landing-single">
      <section className="landing-card card">
        <p className="eyebrow">SETLISTLOKAL</p>
        <h2>Daftar Akun Baru</h2>
        <p className="muted">Akun baru otomatis berperan sebagai User (akses baca katalog setlist).</p>
        <RegisterForm />
      </section>
    </main>
  );
}
