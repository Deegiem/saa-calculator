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
  description:
    "How Sa'a calculates Zakatul Fitr, why the schools differ, and how to pick your ruling.",
};

function QAItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group border-t border-line py-4 first:border-t-0">
      <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 text-[1.02rem] font-semibold">
        <span>{q}</span>
        <span
          aria-hidden="true"
          className="flex-none text-muted transition-transform group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="mt-2 text-[0.95rem] leading-[1.65] text-muted">{a}</div>
    </details>
  );
}

export default async function FAQPage() {
  const fromKv = await getFaqSections();
  const sections: FAQSection[] = fromKv ?? DEFAULT_FAQ;

  return (
    <main className="mx-auto max-w-[720px]">
      <header className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-[0.9rem] font-medium text-accent"
        >
          ← Back to calculator
        </Link>
        <h1 className="mt-4 font-display text-[2rem] font-extrabold tracking-[-0.02em]">
          Questions, answered
        </h1>
        <p className="mt-2 text-[1.05rem] text-muted">
          How Sa&apos;a calculates Zakatul Fitr, why the schools differ, and how
          to pick your ruling.
        </p>
      </header>

      <nav aria-label="Sections" className="mb-10">
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[0.9rem]">
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="text-accent underline-offset-2 hover:underline"
              >
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex flex-col gap-12">
        {sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`h-${s.id}`}>
            <h2
              id={`h-${s.id}`}
              className="mb-2 font-display text-[1.35rem] font-bold"
            >
              {s.title}
            </h2>
            <div>
              {s.items.map((item, i) => (
                <QAItem key={i} q={item.q} a={item.a} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="mt-16 border-t border-line pt-6 text-[0.85rem] text-muted">
        <p>
          Sa&apos;a is a calculator, not a fatwa. Confirm anything unclear with
          your local imam.
        </p>
      </footer>
    </main>
  );
}