'use client';

import Link from 'next/link';
import { useFormState } from 'react-dom';
import { loginAction } from '@/app/actions/auth';
import SubmitButton from '@/components/SubmitButton';

export default function LoginForm() {
  const [state, formAction] = useFormState(loginAction, { error: null });

  return (
    <form action={formAction} className="stack" noValidate>
      {state?.error && <div className="alert alert-error" role="alert">{state.error}</div>}
      <label className="field">
        <span>Email</span>
        <input type="email" name="email" autoComplete="email" defaultValue={state?.email || ''} required />
      </label>
      <label className="field">
        <span>Password</span>
        <input type="password" name="password" autoComplete="current-password" required />
      </label>
      <SubmitButton pendingText="Masuk...">Masuk</SubmitButton>
      <p className="muted center">
        Belum punya akun? <Link href="/register">Daftar sebagai User</Link>
      </p>
    </form>
  );
}
