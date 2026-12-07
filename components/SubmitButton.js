'use client';

import { useFormStatus } from 'react-dom';

export default function SubmitButton({ children, pendingText = 'Memproses...', className = 'btn btn-primary' }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? pendingText : children}
    </button>
  );
}
