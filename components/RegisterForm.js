'use client';

import Link from 'next/link';
import { useFormState } from 'react-dom';
import { registerAction } from '@/app/actions/auth';
import SubmitButton from '@/components/SubmitButton';

export default function RegisterForm() {
  const [state, formAction] = useFormState(registerAction, { error: null });

  return (
    <form action={formAction} className="stack" noValidate>
      {state?.error && <div className="alert alert-error" role="alert">{state.error}</div>}
      <label className="field">
        <span>Nama</span>
        <input type="text" name="nama" autoComplete="name" maxLength={100} defaultValue={state?.nama || ''} required />
      </label>
      <label className="field">
        <span>Email</span>
        <input type="email" name="email" autoComplete="email" defaultValue={state?.email || ''} required />
      </label>
      <label className="field">
        <span>Password (min. 8 karakter)</span>
        <input type="password" name="password" autoComplete="new-password" minLength={8} maxLength={72} required />
      </label>
      <label className="field">
        <span>Konfirmasi password</span>
        <input type="password" name="konfirmasi" autoComplete="new-password" required />
      </label>
      <SubmitButton pendingText="Mendaftar...">Daftar</SubmitButton>
      <p className="muted center">
        Sudah punya akun? <Link href="/">Masuk</Link>
      </p>
    </form>
  );
}
