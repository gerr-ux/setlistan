import Link from 'next/link';
import { logoutAction } from '@/app/actions/auth';

export default function Header({ user, nav = [] }) {
  return (
    <header className="header">
      <div className="container header-inner">
        <Link href={user.role === 'admin' ? '/admin' : '/beranda'} className="brand">
          <span className="brand-dot" aria-hidden="true" />
          SETLIST<span>LOKAL</span>
        </Link>
        <nav className="nav">
          {nav.map((n) => (
            <Link key={n.href} href={n.href}>{n.label}</Link>
          ))}
        </nav>
        <div className="header-user">
          <span className="user-chip">
            {user.nama} <small>{user.role}</small>
          </span>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-ghost btn-sm">Keluar</button>
          </form>
        </div>
      </div>
    </header>
  );
}
