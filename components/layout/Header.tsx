// components/layout/Header.tsx
// Full-bleed dark header strip.
import Link from 'next/link';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

interface Props {
  whenText: string;
}

export function Header({ whenText }: Props) {
  return (
    <header
      className={[
        '-mx-4',
        '-mt-7',
        'mb-10',
        'bg-panel px-4 py-6 text-panel-ink md:py-8',
      ].join(' ')}
    >
      <div className="mx-auto max-w-[1120px]">
        {/* Eyebrow */}
        <p className="mb-3 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-panel-num">
          Ramadan 1448 · 2027
        </p>

        {/* Wordmark + controls row */}
        <div className="flex items-start justify-between gap-4">
          <h1 className="flex flex-wrap items-baseline gap-x-3">
            <span className="font-display text-[clamp(2.5rem,8vw,4.5rem)] font-semibold leading-none tracking-[-0.02em]">
              Sa&apos;a
            </span>
            <span
              lang="ar"
              dir="rtl"
              className="font-ar text-[clamp(2.4rem,7.6vw,4.3rem)] leading-none text-panel-num"
            >
              صاع
            </span>
            <span className="sr-only">Zakatul Fitr calculator</span>
          </h1>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/faq"
              className="inline-flex min-h-11 items-center rounded-md px-2 text-[0.9rem] font-medium text-panel-muted hover:text-panel-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-panel-num"
            >
              FAQ
            </Link>
          </div>
        </div>

        {/* Tagline */}
        <p className="mt-4 max-w-[52ch] text-[1.1rem] leading-snug font-medium text-panel-ink text-pretty">
          Work out the Zakatul Fitr your household owes, and see every step of
          the sum.
        </p>

        {/* When line */}
        <p className="mt-3 font-mono text-[0.82rem] text-panel-muted">
          {whenText}
        </p>
      </div>
    </header>
  );
}