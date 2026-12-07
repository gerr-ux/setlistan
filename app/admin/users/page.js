import Alert from '@/components/Alert';
import ConfirmButton from '@/components/ConfirmButton';
import { sql } from '@/lib/db';
import { requireAdminPage } from '@/lib/session';
import { formatWaktu } from '@/lib/format';
import { deleteUser } from '@/app/actions/admin';

export default async function UsersPage({ searchParams }) {
  await requireAdminPage();
  const users = await sql`SELECT id, nama, email, role, created_at FROM users ORDER BY role ASC, created_at DESC`;

  return (
    <>
      <div className="page-head">
        <h1>Akun Pengguna</h1>
        <p className="muted">Hapus akun spam/tidak valid. Akun admin tidak dapat dihapus dari sini.</p>
      </div>
      <Alert error={searchParams?.error} ok={searchParams?.ok} />

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Nama</th><th>Email</th><th>Role</th><th>Terdaftar</th><th /></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.nama}</strong></td>
                  <td>{u.email}</td>
                  <td><span className={`badge ${u.role === 'admin' ? 'badge-admin' : ''}`}>{u.role}</span></td>
                  <td>{formatWaktu(u.created_at)}</td>
                  <td className="actions">
                    {u.role === 'user' && (
                      <form action={deleteUser}>
                        <input type="hidden" name="id" value={u.id} />
                        <ConfirmButton message={`Hapus akun ${u.email}?`}>Hapus</ConfirmButton>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
