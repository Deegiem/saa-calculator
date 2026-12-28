// lib/faq-defaults.ts
// Default FAQ content. Used when KV has no config:faq yet, or if KV fails.
// The /faq page reads from KV first, then falls back here.

import type { FAQSection } from '@/lib/kv';

export const DEFAULT_FAQ: FAQSection[] = [
  {
    id: 'what',
    title: 'What is Zakatul Fitr?',
    items: [
      {
        q: 'What is it?',
        a: "Zakatul Fitr (also called fitrana or sadaqatul fitr) is a small obligatory charity every Muslim who has more than their household needs for the day and night of Eid must give. It is paid once a year, at the end of Ramadan, before the Eid prayer.",
      },
      {
        q: 'Who is it for?',
        a: 'Poor and needy Muslims in your community — not for people you already support. The point is to make sure no one goes hungry on Eid day.',
      },
      {
        q: 'How much is it?',
        a: "One sa' of the main staple food in your area, per person in your household. The Hanafi school says half a sa' of wheat (or its cash value) per person. This calculator handles both.",
      },
    ],
  },
  {
    id: 'schools',
    title: 'Why do the schools differ?',
    items: [
      {
        q: 'The four schools',
        a: "The Maliki, Shafi'i and Hanbali schools give one sa' of food per person. The Hanafi school gives half a sa' of wheat (or its value in cash) per person. That's the main difference.",
      },
      {
        q: 'Who do I pay for?',
        a: 'All schools agree you pay for yourself and your young children. They differ on wives, adult children, parents, house help, and unborn babies. Under each school, the calculator marks each row as Required or Optional, with the reason shown inline.',
      },
      {
        q: 'Which school do most Nigerian Muslims follow?',
        a: "The Maliki school. If you're not sure, that's the default here. If your imam rules differently, follow your imam.",
      },
    ],
  },
  {
    id: 'calculation',
    title: 'How does the calculation work?',
    items: [
      {
        q: 'The formula',
        a: "people × 1 sa' × kg-per-sa' × price-per-kg. Under Hanafi it's people × ½ sa' × kg-per-½sa' × price-per-kg. The cash figure is rounded up to the nearest ₦50 so no one is short.",
      },
      {
        q: 'What is a sa?',
        a: "A sa' is a measure of volume, not weight. Its weight changes with the food. Different scholars estimate it as 2.1 kg, 2.4 kg or 3 kg of wheat, for example. Under Hanafi, half a sa' of wheat is estimated at 1.625 kg, 1.875 kg or 2.32 kg. The calculator lets you pick any of these.",
      },
      {
        q: 'What about dericas and milk tins?',
        a: "Nigerian markets often sell by volume, not weight. A sa' is commonly estimated at 3 dericas or 14 milk tins. The calculator converts between kg and these measures automatically.",
      },
    ],
  },
  {
    id: 'cash',
    title: 'Can I pay in cash?',
    items: [
      {
        q: "The schools' positions",
        a: "The Maliki, Shafi'i and Hanbali schools generally ask for food. The Hanafi school explicitly allows cash (the value of half a sa' of wheat). Many present-day scholars across the schools allow cash where it serves the poor better. If you're unsure, ask your imam.",
      },
      {
        q: 'What does the calculator do?',
        a: 'It shows both. The Ledger displays the food amount and the cash value side by side, with the exact sum and the rounded sum.',
      },
    ],
  },
  {
    id: 'timing',
    title: 'When can I pay?',
    items: [
      {
        q: 'The best time',
        a: "On Eid day, before the Eid prayer. That's the sunnah. After the prayer, it becomes ordinary charity, not Zakatul Fitr.",
      },
      {
        q: 'Can I pay early?',
        a: "The Shafi'i school allows paying from the first day of Ramadan. The Maliki and Hanbali schools allow one or two days before Eid. The Hanafi school allows paying even before Ramadan ends.",
      },
    ],
  },
  {
    id: 'prices',
    title: 'How accurate are the example prices?',
    items: [
      {
        q: 'Are they real prices?',
        a: "No. The example prices (rice ₦2,200/kg, beans ₦2,600/kg, etc.) are placeholders. They are not market data. Always replace them with today's price at your own market.",
      },
      {
        q: "Why does the weight of one sa' matter so much?",
        a: "Because it multiplies the price. If one sa' is 2.4 kg and rice is ₦2,200/kg, one person owes ₦5,280. If one sa' is 3 kg, they owe ₦6,600 — a ₦1,300 difference.",
      },
    ],
  },
  {
    id: 'limits',
    title: "What Sa'a does not do",
    items: [
      {
        q: 'It is not a fatwa',
        a: "Sa'a is a calculator. It follows published rulings and shows its sources. It does not issue new rulings, and it cannot replace your imam.",
      },
      {
        q: 'It does not know your household',
        a: "You tell it who is in your household. Your counts are stored only on your device (IndexedDB), not on any server.",
      },
    ],
  },
];