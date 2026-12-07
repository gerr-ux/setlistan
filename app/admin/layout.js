import Header from '@/components/Header';
import { requireAdminPage } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard Admin — SETLISTLOKAL' };

const NAV = [
  { href: '/admin', label: 'Ringkasan' },
  { href: '/admin/musisi', label: 'Musisi' },
  { href: '/admin/gigs', label: 'Jadwal & Setlist' },
  { href: '/admin/users', label: 'Pengguna' },
];

export default async function AdminLayout({ children }) {
  const user = await requireAdminPage();
  return (
    <>
      <Header user={user} nav={NAV} />
      <main className="container page">{children}</main>
    </>
  );
}
