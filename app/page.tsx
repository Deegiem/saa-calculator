// app/page.tsx — full replacement

import { CalculatorShell } from '@/components/calculator/CalculatorShell';
import { getEidConfig } from '@/lib/kv';
import { FALLBACK_EID_DATE } from '@/lib/fiqh/constants';
import { cacheLife } from 'next/cache';
import Link from 'next/link';

export default async function HomePage() {
  'use cache';
  cacheLife('minutes');

  let eid = FALLBACK_EID_DATE;
  try {
    const cfg = await getEidConfig();
    if (cfg) eid = cfg.date;
  } catch {
    // KV unreachable — fall back to the constant.
  }
  return (
    <>
      <CalculatorShell eid={eid} />
      <footer className="mx-auto mt-16 max-w-[1120px] border-t border-line pt-6 text-[0.85rem] text-muted">
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/faq" className="text-accent underline-offset-2 hover:underline">
            FAQ
          </Link>
          <Link href="/admin/login" className="text-muted underline-offset-2 hover:underline">
            Admin
          </Link>
        </p>
      </footer>
    </>
  );
}