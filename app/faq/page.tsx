// app/faq/page.tsx
// Static FAQ. Server Component. No state, no effects.

import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: "FAQ — Sa'a Zakatul Fitr Calculator",
  description:
    "How Sa'a calculates Zakatul Fitr, why the schools differ, and how to pick your ruling.",
};

interface QA {
  q: string;
  a: React.ReactNode;
}

interface Section {
  id: string;
  title: string;
  items: QA[];
}

const SECTIONS: Section[] = [
  {
    id: 'what',
    title: 'What is Zakatul Fitr?',
    items: [
      {
        q: 'What is it?',
        a: (
          <>
            Zakatul Fitr (also called fitrana or sadaqatul fitr) is a small
            obligatory charity every Muslim who has more than their household
            needs for the day and night of Eid must give. It is paid once a
            year, at the end of Ramadan, before the Eid prayer.
          </>
        ),
      },
      {
        q: 'Who is it for?',
        a: (
          <>
            Poor and needy Muslims in your community — not for people you
            already support. The point is to make sure no one goes hungry on
            Eid day.
          </>
        ),
      },
      {
        q: 'How much is it?',
        a: (
          <>
            One sa&apos; of the main staple food in your area, per person in
            your household. The Hanafi school says half a sa&apos; of wheat (or
            its cash value) per person. This calculator handles both.
          </>
        ),
      },
    ],
  },
  {
    id: 'schools',
    title: 'Why do the schools differ?',
    items: [
      {
        q: 'The four schools',
        a: (
          <>
            The Maliki, Shafi&apos;i and Hanbali schools give one sa&apos; of
            food per person. The Hanafi school gives half a sa&apos; of wheat
            (or its value in cash) per person. That&apos;s the main difference.
          </>
        ),
      },
      {
        q: 'Who do I pay for?',
        a: (
          <>
            All schools agree you pay for yourself and your young children. They
            differ on wives, adult children, parents, house help, and unborn
            babies. Under each school, the calculator marks each row as{' '}
            <strong>Required</strong> or <strong>Optional</strong>, with the
            reason shown inline. Tick &quot;Also pay for optional people&quot; if
            you want to include them anyway.
          </>
        ),
      },
      {
        q: 'Which school do most Nigerian Muslims follow?',
        a: (
          <>
            The Maliki school. If you&apos;re not sure, that&apos;s the default
            here. If your imam rules differently, follow your imam.
          </>
        ),
      },
    ],
  },
  {
    id: 'calculation',
    title: 'How does the calculation work?',
    items: [
      {
        q: 'The formula',
        a: (
          <>
            <code className="rounded bg-bg px-1.5 py-0.5 font-mono text-[0.85em]">
              people × 1 sa&apos; × kg-per-sa&apos; × price-per-kg
            </code>
            . Under Hanafi it&apos;s{' '}
            <code className="rounded bg-bg px-1.5 py-0.5 font-mono text-[0.85em]">
              people × ½ sa&apos; × kg-per-½sa&apos; × price-per-kg
            </code>
            . The cash figure is rounded <em>up</em> to the nearest ₦50 so no
            one is short.
          </>
        ),
      },
      {
        q: 'A worked example',
        a: (
          <>
            Maliki, 1 person, rice at ₦2,200 per kg, one sa&apos; = 2.4 kg:
            <br />
            1 × 1 sa&apos; × 2.4 kg × ₦2,200 = <strong>₦5,280</strong>, rounded
            to <strong>₦5,300</strong>. The Ledger&apos;s &quot;The
            working&quot; panel shows these steps for whatever you enter.
          </>
        ),
      },
      {
        q: 'What is a sa&apos;?',
        a: (
          <>
            A sa&apos; is a measure of <em>volume</em>, not weight. Its weight
            changes with the food. Different scholars estimate it as 2.1 kg,
            2.4 kg or 3 kg of wheat, for example. Under Hanafi, half a
            sa&apos; of wheat is estimated at 1.625 kg, 1.875 kg or 2.32 kg.
            The calculator lets you pick any of these. If you&apos;re unsure,
            give the larger amount — giving more is fine, giving less is not
            enough.
          </>
        ),
      },
      {
        q: 'What about dericas and milk tins?',
        a: (
          <>
            Nigerian markets often sell by volume, not weight. A sa&apos; is
            commonly estimated at 3 dericas or 14 milk tins. The calculator
            converts between kg and these measures automatically, so you can
            price in whichever unit you actually buy in.
          </>
        ),
      },
    ],
  },
  {
    id: 'cash',
    title: 'Can I pay in cash?',
    items: [
      {
        q: 'The schools&apos; positions',
        a: (
          <>
            The Maliki, Shafi&apos;i and Hanbali schools generally ask for food.
            The Hanafi school explicitly allows cash (the value of half a
            sa&apos; of wheat). Many present-day scholars across the schools
            allow cash where it serves the poor better. If you&apos;re unsure,
            ask your imam.
          </>
        ),
      },
      {
        q: 'What does the calculator do?',
        a: (
          <>
            It shows both. The Ledger displays the food amount and the cash
            value side by side, with the exact sum and the rounded sum. You
            choose which to give based on your school and your imam&apos;s
            guidance.
          </>
        ),
      },
    ],
  },
  {
    id: 'timing',
    title: 'When can I pay?',
    items: [
      {
        q: 'The best time',
        a: (
          <>
            On Eid day, before the Eid prayer. That&apos;s the sunnah. After the
            prayer, it becomes ordinary charity, not Zakatul Fitr.
          </>
        ),
      },
      {
        q: 'Can I pay early?',
        a: (
          <>
            The Shafi&apos;i school allows paying from the first day of Ramadan.
            The Maliki and Hanbali schools allow one or two days before Eid,
            following what the Companions did. The Hanafi school allows paying
            even before Ramadan ends. The calculator&apos;s &quot;When to
            pay&quot; section updates based on your school.
          </>
        ),
      },
    ],
  },
  {
    id: 'prices',
    title: 'How accurate are the example prices?',
    items: [
      {
        q: 'Are they real prices?',
        a: (
          <>
            No. The example prices (rice ₦2,200/kg, beans ₦2,600/kg, etc.) are
            placeholders. They are <strong>not</strong> market data. Always
            replace them with today&apos;s price at your own market. The
            calculator&apos;s &quot;Example price&quot; chip disappears the
            moment you type your own price, so you can see whether a number is
            yours or the example.
          </>
        ),
      },
      {
        q: 'Why does the weight of one sa&apos; matter so much?',
        a: (
          <>
            Because it multiplies the price. If one sa&apos; is 2.4 kg and rice
            is ₦2,200/kg, one person owes ₦5,280. If one sa&apos; is 3 kg, they
            owe ₦6,600 — a ₦1,300 difference. That&apos;s why the calculator
            makes you pick the weight explicitly instead of hiding a default.
          </>
        ),
      },
    ],
  },
  {
    id: 'limits',
    title: 'What Sa&apos;a does not do',
    items: [
      {
        q: 'It is not a fatwa',
        a: (
          <>
            Sa&apos;a is a calculator. It follows published rulings and shows
            its sources. It does not issue new rulings, and it cannot replace
            your imam. If anything here conflicts with what your imam teaches,
            follow your imam.
          </>
        ),
      },
      {
        q: 'It does not know your household',
        a: (
          <>
            You tell it who is in your household. It cannot verify your
            situation, and it does not need to — it just does the arithmetic
            once you&apos;ve counted. Your counts are stored only on your
            device (in your browser&apos;s IndexedDB), not on any server.
          </>
        ),
      },
    ],
  },
];

function QAItem({ q, a }: QA) {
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

export default function FAQPage() {
  return (
    <main className="mx-auto max-w-180">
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
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="text-accent underline-offset-2 hover:underline">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex flex-col gap-12">
        {SECTIONS.map((s) => (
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
          your local imam. The sources the app relies on are listed on the{' '}
          <Link href="/" className="text-accent underline-offset-2 hover:underline">
            calculator page
          </Link>
          .
        </p>
      </footer>
    </main>
  );
}