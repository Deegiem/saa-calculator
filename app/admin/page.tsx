// app/admin/page.tsx
// Admin dashboard. Server Component. Auth check via isAdmin().
// Reads stats + Eid config directly from KV (no HTTP round-trip).
export const instant = false;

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

// Admin pages must not be cached — the cookie check and stats are per-request.
// Under Cache Components (Next.js 16), no caching is the default, so no
// 'use cache' directive is added here. The route is dynamic by virtue of
// reading cookies().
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
        <main className="mx-auto max-w-[1120px]">
            <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1 text-[0.9rem] font-medium text-accent"
                    >
                        ← Back to calculator
                    </Link>
                    <h1 className="mt-3 font-display text-[2rem] font-extrabold tracking-[-0.02em]">
                        Sa&apos;a dashboard
                    </h1>
                    <p className="mt-1 text-[0.95rem] text-muted">
                        Usage stats and the Eid date shown to users.
                    </p>
                </div>
                <SignOutButton />
            </header>

            {!stats ? (
                <p className="rounded-block border border-line bg-mark-soft p-4 text-[0.92rem] text-mark-ink">
                    Could not read stats from KV. Check the Upstash connection.
                </p>
            ) : (
                <div className="flex flex-col gap-8">
                    <section aria-labelledby="h-stats">
                        <h2 id="h-stats" className="mb-3 font-display text-[1.35rem] font-bold">
                            At a glance
                        </h2>
                        <StatsCards
                            visitors={stats.visitors}
                            calculations={stats.calculations}
                            downloads={stats.downloads}
                        />
                    </section>

                    <section aria-labelledby="h-schools">
                        <h2 id="h-schools" className="mb-3 font-display text-[1.35rem] font-bold">
                            Schools chosen
                        </h2>
                        <div className="rounded-block border border-line bg-surface p-5">
                            <SchoolChart schools={stats.schools} />
                        </div>
                    </section>

                    <section aria-labelledby="h-eid">
                        <h2 id="h-eid" className="mb-3 font-display text-[1.35rem] font-bold">
                            Eid date
                        </h2>
                        <EidDateEditor
                            initialDate={eidDate}
                            initialConfirmed={confirmed}
                            initialSource={source}
                        />
                    </section>
                    <section aria-labelledby="h-faq">
                        <h2 id="h-faq" className="mb-3 font-display text-[1.35rem] font-bold">
                            FAQ
                        </h2>
                        <FaqEditor />
                    </section>
                </div>
            )}
        </main>
    );
}