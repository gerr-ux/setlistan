import './globals.css';

export const metadata = {
  title: 'SETLISTLOKAL — Setlist & Riwayat Penampilan Musisi Lokal',
  description:
    'Direktori skena musik lokal: cek kapan band atau penyanyi lokal terakhir manggung, venue-nya, dan lagu apa saja yang dibawakan.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
