// app/admin/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.ok) {
        router.push('/admin');
        router.refresh(); // re-run server components so the new cookie is used
      } else {
        setError('Wrong password.');
      }
    } catch {
      setError('Could not reach the server. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-[420px] flex-col justify-center">
      <header className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-[0.9rem] font-medium text-accent"
        >
          ← Back to calculator
        </Link>
        <h1 className="mt-4 font-display text-[1.75rem] font-extrabold">
          Admin sign in
        </h1>
        <p className="mt-1 text-[0.95rem] text-muted">
          Sa&apos;a&apos;s dashboard. For the site admin only.
        </p>
      </header>

      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[0.9rem] font-semibold">Password</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="h-11 w-full rounded-field border border-line bg-bg px-3 font-mono"
          />
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-field bg-mark-soft px-3 py-2 text-[0.9rem] text-mark-ink"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 inline-flex min-h-11 items-center justify-center rounded-field border border-accent bg-accent px-4 py-2 text-[0.95rem] font-semibold text-accent-ink disabled:opacity-60"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}