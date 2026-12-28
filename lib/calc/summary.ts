// lib/calc/summary.ts
// Builds the plain-text summary used by "Copy summary" and "Send on WhatsApp".
// Pure: input SaState + CalcResult, output string.

import type { CalcResult, SaState } from '@/lib/types';
import { MEAS, SCHOOLS, stapleById } from '@/lib/fiqh/constants';

function num(n: number, d = 2): string {
  return n.toLocaleString('en-NG', { maximumFractionDigits: d });
}
function naira(n: number): string {
  return '₦' + Math.round(n).toLocaleString('en-NG');
}
function kgText(n: number): string {
  return num(n, 1) + ' kg';
}
function mname(m: { name: string; plural: string }, n: number): string {
  return n === 1 ? m.name : m.plural;
}
function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function fmtDate(d: Date): string {
  return d.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function buildSummary(state: SaState, r: CalcResult): string {
  const m = MEAS[state.measure];
  const hanafi = r.hanafi;
  const priceOk = r.costEach > 0;
  const staple = stapleById(state.staple);
  const eid = parseDate(state.eid);

  const who = r.lines
    .filter((l) => l.counted)
    .map((l) => (l.n > 1 ? `${l.label.toLowerCase()} × ${l.n}` : l.label.toLowerCase()))
    .join(', ');

  const out: string[] = [
    `Zakatul Fitr for my household (${SCHOOLS[state.school].name} ruling)`,
    `${r.people} ${r.people === 1 ? 'person' : 'people'}: ${who}`,
  ];

  if (hanafi) {
    out.push(`Food: ${num(r.kgTotal, 2)} kg of wheat, or the same value in another food`);
    if (priceOk) {
      out.push(
        `Cash: ${naira(r.cashRounded)} at ${naira(state.wheatPrice ?? 0)} per kg of wheat${
          state.wheatTouched ? '' : ' (example price)'
        }`,
      );
    }
  } else {
    out.push(
      `Food: ${num(r.measTotal ?? 0, 0)} ${mname(m, r.measTotal ?? 0)} of ${staple.name.toLowerCase()} (${num(r.saTotal, 0)} sa', about ${kgText(r.kgTotal)})`,
    );
    if (priceOk) {
      out.push(
        `Cash: ${naira(r.cashRounded)} at ${naira(state.price ?? 0)} per ${
          state.priceUnit === 'kg' ? 'kg' : m.name
        }${state.priceTouched ? '' : ' (example price)'}`,
      );
    }
  }

  out.push(`Pay before the Eid prayer on ${fmtDate(eid)} (expected).`);
  out.push("Worked out with Sa'a.");

  return out.join('\n');
}