// components/admin/SignOutButton.tsx
'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    setBusy(true);
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
className="inline-flex min-h-10 items-center justify-center rounded-field border border-line bg-bg px-3 py-1.5 text-[0.88rem] font-medium text-muted disabled:opacity-60 hover:bg-red-600 hover:text-white hover:border-red-600 focus-visible:outline-3 focus-visible:outline-mark focus-visible:outline-offset-2"    >
      {busy ? 'Signing out…' : 'Sign out'}
    </button>
  );
}