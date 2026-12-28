// app/faq/page.tsx
// FAQ page. Reads sections from KV; falls back to defaults.
export const instant = false;

import type { Metadata } from 'next';
import Link from 'next/link';
import { getFaqSections } from '@/lib/kv';
import { DEFAULT_FAQ } from '@/lib/faq-defaults';
import type { FAQSection } from '@/lib/kv';

export const metadata: Metadata = {
  title: "FAQ — Sa'a Zakatul Fitr Calculator",
  description: "How Sa'a calculates Zakatul Fitr, why the schools differ, and how to pick your ruling.",
};

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

function QAItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group">
      <summary
        className={`flex min-h-12 cursor-pointer list-none items-center justify-between gap-6 py-3.5 text-[1rem] font-medium leading-snug [&::-webkit-details-marker]:hidden ${focusRing} rounded-md`}
      >
        <span className="min-w-0">{q}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="size-4 flex-none text-muted transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m5 8 5 5 5-5" />
        </svg>
      </summary>
      <div className="max-w-[62ch] whitespace-pre-line pb-5 text-[0.95rem] leading-[1.7] text-muted">{a}</div>
    </details>
  );
}

export default async function FAQPage() {
  const fromKv = await getFaqSections();
  const sections: FAQSection[] = fromKv ?? DEFAULT_FAQ;

  return (
    <main className="mx-auto max-w-[720px] pb-16">
      <header className="mb-10">
        <Link
          href="/"
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-md text-[0.9rem] font-medium text-accent ${focusRing}`}
        >
          <span aria-hidden="true">←</span> Calculator
        </Link>
        <h1 className="mt-4 font-display text-[clamp(1.75rem,4vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.02em] [text-wrap:balance]">
          Questions, answered
        </h1>
        <p className="mt-3 max-w-[56ch] text-[1.05rem] leading-[1.6] text-muted">
          How Sa&apos;a calculates Zakatul Fitr, why the schools differ, and how to pick your ruling.
        </p>
      </header>

      {sections.length > 1 && (
        <nav aria-label="Jump to a section" className="mb-12">
          <ul className="flex flex-wrap gap-2">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className={`inline-flex min-h-10 items-center rounded-full border border-line px-4 text-[0.9rem] text-muted transition-colors hover:border-accent hover:text-accent ${focusRing}`}
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="flex flex-col gap-14">
        {sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`h-${s.id}`} className="scroll-mt-6">
            <h2
              id={`h-${s.id}`}
              className="mb-3 font-display text-[1.25rem] font-semibold leading-snug tracking-[-0.01em]"
            >
              {s.title}
            </h2>
            <div className="divide-y divide-line border-y border-line">
              {s.items.map((item, i) => (
                <QAItem key={i} q={item.q} a={item.a} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="mt-16 border-t border-line pt-6 text-[0.875rem] leading-[1.6] text-muted">
        <p className="max-w-[56ch]">
          Sa&apos;a is a calculator, not a fatwa. Confirm anything unclear with your local imam.
        </p>
      </footer>
    </main>
  );
}