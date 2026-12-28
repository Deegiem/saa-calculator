// components/layout/Header.tsx
// Top of the page: wordmark, Arabic, tagline, and the "when" line.
// Server-safe: no state, no effects. `whenText` is passed in.
import Link from 'next/link';

interface Props {
  whenText: string;
}

export function Header({ whenText }: Props) {
  return (
    <header className="flex flex-wrap items-baseline gap-x-5 gap-y-1.5 pb-[22px]">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-[2.4rem] font-extrabold leading-none tracking-[-0.02em]">
          Sa&apos;a
        </span>
        <span
          lang="ar"
          dir="rtl"
          className="font-ar text-[1.7rem] leading-none text-accent"
        >
          صاع
        </span>
        <Link
          href="/faq"
          className="ml-2 self-center text-[0.85rem] font-medium text-accent underline-offset-2 hover:underline"
        >
          FAQ
        </Link>
      </div>
      <p className="min-w-0 flex-[1_1_260px] text-[1.05rem] text-muted">
        Work out the Zakatul Fitr your household owes, and see every step of the sum.
      </p>
      <p className="flex-[1_0_100%] font-mono text-[0.8rem] text-muted">
        {whenText}
      </p>
    </header>
  );
}