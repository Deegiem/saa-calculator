// components/layout/Header.tsx
// The top of the page: wordmark, tagline, and the "when" line.

interface Props {
  whenText: string;
}

export function Header({ whenText }: Props) {
  return (
    <header className="mb-8">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-display text-[2.5rem] font-extrabold leading-none tracking-[-0.02em]">
          Sa&apos;a
        </span>
        <span
          lang="ar"
          dir="rtl"
          className="font-ar text-[1.8rem] leading-none text-accent"
        >
          صاع
        </span>
      </div>

      <p className="mt-3 max-w-[560px] text-[1.1rem] leading-[1.5] text-muted">
        Work out the Zakatul Fitr your household owes, and see every step of the sum.
      </p>

      <p className="mt-2 font-mono text-[0.82rem] text-muted">
        {whenText}
      </p>
    </header>
  );
}