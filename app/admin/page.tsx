// app/admin/page.tsx
// Admin dashboard. Server Component. Auth check via isAdmin().
// Reads stats + Eid config directly from KV (no HTTP round-trip).
export const instant = false;

import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin-auth';
import { getEidConfig, getStatsSnapshot } from '@/lib/kv';
import { FALLBACK_EID_DATE } from '@/lib/fiqh/constants';
import { StatsCards } from '@/components/admin/StatsCards';
import { SchoolChart } from '@/components/admin/SchoolChart';
import { EidDateEditor } from '@/components/admin/EidDateEditor';
import { SignOutButton } from '@/components/admin/SignOutButton';
import { FaqEditor } from '@/components/admin/FaqEditor';

// Per-request: the cookie check and stats must never be cached.

function Section({ id, title, hint, children }: { id: string; title: string; hint?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`h-${id}`} className="flex flex-col gap-4">
      <div>
        <h2 id={`h-${id}`} className="font-display text-[1.25rem] font-semibold leading-snug tracking-[-0.01em]">
          {title}
        </h2>
        {hint && <p className="mt-1 max-w-[60ch] text-[0.9rem] leading-[1.55] text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

export default async function AdminPage() {
  if (!(await isAdmin())) {
    redirect('/admin/login');
  }

  const [stats, cfg] = await Promise.all([
    getStatsSnapshot().catch(() => null),
    getEidConfig().catch(() => null),
  ]);

  const eidDate = cfg?.date ?? FALLBACK_EID_DATE;
  const confirmed = cfg?.confirmed ?? false;
  const source: 'kv' | 'fallback' = cfg ? 'kv' : 'fallback';

  return (
    <main className="mx-auto max-w-[960px] pb-16">
      <header className="mb-10 flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-[0.9rem] font-medium text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span aria-hidden="true">←</span> Calculator
          </Link>
          <h1 className="mt-4 font-display text-[clamp(1.75rem,4vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
            Dashboard
          </h1>
          <p className="mt-2 text-[1rem] leading-[1.55] text-muted">Usage, the Eid date, and the FAQ shown to visitors.</p>
        </div>
        <SignOutButton />
      </header>

      {!stats && (
        <p
          role="alert"
          className="mb-10 rounded-block border border-line bg-mark-soft p-4 text-[0.92rem] leading-[1.55] text-mark-ink"
        >
          Usage numbers could not be loaded. Check the Upstash connection. You can still edit the Eid date and FAQ
          below.
        </p>
      )}

      <div className="flex flex-col gap-14">
        {stats && (
          <>
            <Section id="stats" title="At a glance">
              <StatsCards visitors={stats.visitors} calculations={stats.calculations} downloads={stats.downloads} />
            </Section>

            <Section id="schools" title="Schools chosen" hint="Which ruling visitors pick most often.">
              <div className="rounded-block border border-line bg-surface p-5">
                <SchoolChart schools={stats.schools} />
              </div>
            </Section>
          </>
        )}

        <Section
          id="eid"
          title="Eid date"
          hint="Shown to every visitor and used for the countdown and payment deadlines. Mark it confirmed once the moon is sighted."
        >
          <EidDateEditor initialDate={eidDate} initialConfirmed={confirmed} initialSource={source} />
        </Section>

        <Section id="faq" title="FAQ" hint="Edits appear on the public FAQ page straight away.">
          <FaqEditor />
        </Section>
      </div>
    </main>
  );
}