// components/layout/Header.tsx
// The top of the page: wordmark, one-line purpose, and the Eid line.
import Link from 'next/link';

interface Props {
  whenText: string;
}

export function Header({ whenText }: Props) {
  return (
    <header className="mb-12">
      <div className="flex items-start justify-between gap-4">
        <h1 className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-display text-[2.25rem] font-semibold leading-none tracking-[-0.02em]">
            Sa&apos;a
          </span>
          <span lang="ar" dir="rtl" className="font-ar text-[1.6rem] leading-none text-accent">
            صاع
          </span>
          <span className="sr-only">Zakatul Fitr calculator</span>
        </h1>

        <Link
          href="/faq"
          className="inline-flex min-h-11 items-center rounded-md px-1 text-[0.9rem] font-medium text-muted hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          FAQ
        </Link>
      </div>

      <p className="mt-4 max-w-[52ch] text-[1.1rem] leading-[1.55] text-muted [text-wrap:pretty]">
        Work out the Zakatul Fitr your household owes, and see every step of the sum.
      </p>

      <p className="mt-3 text-[0.9rem] text-muted">{whenText}</p>
    </header>
  );
}