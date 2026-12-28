// app/page.tsx
// Server Component shell. Reads the Eid date (from KV in Phase 5; hardcoded
// fallback now) and mounts the client calculator.

import { CalculatorShell } from '@/components/calculator/CalculatorShell';
import { FALLBACK_EID_DATE } from '@/lib/fiqh/constants';

// Revalidate every 60s in Phase 5 when KV is wired.
// export const revalidate = 60;

export default function HomePage() {
  return <CalculatorShell eid={FALLBACK_EID_DATE} />;
}