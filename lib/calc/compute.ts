// lib/calc/compute.ts
// Pure calculation. No React, no DOM, no storage, no network.
// Input: SaState. Output: CalcResult. Same input always gives same output.

import type { CalcLine, CalcResult, RowId, SaState } from '@/lib/types';
import { MEAS, ROWS } from '@/lib/fiqh/constants';
import { ruling } from '@/lib/fiqh/rulings';

export function compute(state: SaState): CalcResult {
  const hanafi = state.school === 'hanafi';

  // Always count the user themselves.
  const lines: CalcLine[] = [
    { id: 'self', label: 'Yourself', n: 1, status: 'required', counted: true },
  ];

  // Add each household row that has a non-zero count.
  for (const row of ROWS) {
    const n = state.counts[row.id] ?? 0;
    if (n === 0) continue;

    const r = ruling(state.school, row.id);
    lines.push({
      id: row.id,
      label: row.short,
      n,
      status: r.status,
      counted: r.status === 'required' || state.includeOptional,
    });
  }

  // Aggregate counts.
  const people = lines.filter((l) => l.counted).reduce((s, l) => s + l.n, 0);
  const reqPeople = lines
    .filter((l) => l.status === 'required')
    .reduce((s, l) => s + l.n, 0);
  const optPeople = lines
    .filter((l) => l.status === 'optional')
    .reduce((s, l) => s + l.n, 0);

  // Per-person amounts.
  const m = MEAS[state.measure];
  const saEach = hanafi ? 0.5 : 1;
  const kgEach = hanafi ? state.hanafiKg : state.saWeight;
  const measEach = hanafi ? null : m.per;
  const unitPrice = hanafi ? state.wheatPrice : state.price;

  // Cost per person. Use nullish coalescing so a null price gives 0, not NaN.
  const costEach = hanafi
    ? state.hanafiKg * (state.wheatPrice ?? 0)
    : (state.priceUnit === 'kg' ? state.saWeight : m.per) * (state.price ?? 0);

  // Totals.
  const saTotal = people * saEach;
  const kgTotal = Math.round(people * kgEach * 1000) / 1000;
  const measTotal = hanafi ? null : people * measEach!;
  const cash = Math.round(people * costEach * 100) / 100;
  const cashRounded = cash > 0 ? Math.ceil(cash / 50) * 50 : 0;

  return {
    lines,
    people,
    reqPeople,
    optPeople,
    hanafi,
    measure: m,
    saEach,
    kgEach,
    measEach,
    unitPrice,
    costEach,
    saTotal,
    kgTotal,
    measTotal,
    cash,
    cashRounded,
  };
}

// Helper used by tests and by the UI: the default SaState with sensible values.
// Kept here (not in constants) because it depends on both constants and types.
export function defaultCounts(): Record<RowId, number> {
  return {
    spouse: 0,
    minors: 0,
    adultKids: 0,
    parents: 0,
    others: 0,
    helpers: 0,
    unborn: 0,
  };
}