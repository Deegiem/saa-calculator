// components/layout/PhoneDock.tsx
// Fixed bottom dock, shown only on mobile (< 880px).
// Displays the current result and a button that scrolls to the Ledger.
'use client';

import { useCallback } from 'react';

interface Props {
  main: string;   // the big number, e.g. "12 dericas" or "₦6,300"
  sub: string;    // e.g. "4 people · Maliki"
  ledgerId: string;
}

export function PhoneDock({ main, sub, ledgerId }: Props) {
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
      className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-panel-line bg-panel px-4 py-2.5 text-panel-ink md:hidden"
      style={{
        paddingBottom: 'calc(10px + env(safe-area-inset-bottom, 0px))',
        paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))',
        paddingRight: 'max(16px, env(safe-area-inset-right, 0px))',
      }}
    >
      <div className="min-w-0">
        <strong className="block overflow-wrap-anywhere font-display text-[1.25rem] text-panel-num">
          {main}
        </strong>
        <span className="text-[0.8rem] text-panel-muted">{sub}</span>
      </div>
      <button
        type="button"
        onClick={scrollToLedger}
        className="flex min-h-11 flex-none items-center justify-center rounded-field border border-panel-btn bg-panel-btn px-4 py-2 text-[0.92rem] font-semibold text-panel-btn-ink"
      >
        See the sum
      </button>
    </div>
  );
}