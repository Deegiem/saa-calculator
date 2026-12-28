// components/layout/SourcesNote.tsx
import { SOURCES } from '@/lib/fiqh/sources';

export function SourcesNote() {
  return (
    <details className="group mt-12 border-t border-line pt-5">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-md text-[0.95rem] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        Sources and notes
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="size-4 flex-none text-muted transition-transform group-open:rotate-180"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m5 8 5 5 5-5" />
        </svg>
      </summary>

      <div className="mt-3 max-w-[62ch] text-[0.9rem] leading-[1.65] text-muted">
        <p>
          Sa&apos;a follows published rulings. It is a calculator, not a fatwa. Confirm anything unclear with your
          local imam.
        </p>

        <ul className="mt-4 flex flex-col gap-2">
          {SOURCES.map((s) => (
            <li key={s.href}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm text-accent underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {s.title}
              </a>
              <span> · {s.note}</span>
            </li>
          ))}
        </ul>

        <p className="mt-4">
          Example prices are placeholders, not market data. Replace them with today&apos;s price at your own market.
        </p>
      </div>
    </details>
  );
}