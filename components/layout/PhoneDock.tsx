// components/layout/PhoneDock.tsx
// Fixed bottom dock, phones only (< 768px). Shows the current answer and a button to the full sum.
// It slides away while the sum itself is on screen, so the same number is never shown twice.
'use client';

import { useCallback, useEffect, useState } from 'react';

interface Props {
  main: string; // e.g. "12 dericas" or "₦6,300"
  sub: string; // e.g. "4 people · Maliki"
  ledgerId: string;
}

export function PhoneDock({ main, sub, ledgerId }: Props) {
  const [ledgerVisible, setLedgerVisible] = useState(false);

  useEffect(() => {
    const el = document.getElementById(ledgerId);
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setLedgerVisible(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [ledgerId]);

  const scrollToLedger = useCallback(() => {
    const el = document.getElementById(ledgerId);
    if (!el) return;
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      el.scrollIntoView();
    }
  }, [ledgerId]);

  return (
    <div
      aria-hidden={ledgerVisible}
      className={`fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 border-t border-panel-line bg-panel py-3 text-panel-ink transition-transform duration-200 motion-reduce:transition-none md:hidden ${
        ledgerVisible ? 'pointer-events-none translate-y-full' : ''
      }`}
      style={{
        paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
        paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))',
        paddingRight: 'max(16px, env(safe-area-inset-right, 0px))',
      }}
    >
      <div className="min-w-0" aria-live="polite">
        <span className="block text-[0.78rem] leading-tight text-panel-muted">{sub}</span>
        <strong className="mt-0.5 block font-display text-[1.3rem] font-semibold leading-tight text-panel-num [overflow-wrap:anywhere]">
          {main}
        </strong>
      </div>
      <button
        type="button"
        tabIndex={ledgerVisible ? -1 : 0}
        onClick={scrollToLedger}
        className="flex min-h-11 flex-none items-center justify-center rounded-field border border-panel-btn bg-panel-btn px-4 text-[0.92rem] font-semibold text-panel-btn-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-panel-ink"
      >
        See the sum
      </button>
    </div>
  );
}