// tests/compute.test.ts
// Gate tests for the calculator. Six scenarios that must match the prototype.

import { describe, it, expect } from 'vitest';
import { compute, defaultCounts } from '@/lib/calc/compute';
import { DEFAULT_HANAFI_KG, DEFAULT_MEASURE, DEFAULT_SA_WEIGHT, DEFAULT_SCHOOL, DEFAULT_STAPLE } from '@/lib/fiqh/constants';
import type { SaState } from '@/lib/types';

// Build a baseline state; override only what a test cares about.
function baseState(overrides: Partial<SaState> = {}): SaState {
  return {
    school: DEFAULT_SCHOOL,
    enough: true,
    counts: defaultCounts(),
    includeOptional: false,
    payAs: 'food',
    staple: DEFAULT_STAPLE,
    priceUnit: 'kg',
    price: 2200,               // rice example price
    priceTouched: false,
    measure: DEFAULT_MEASURE,
    saWeight: DEFAULT_SA_WEIGHT,
    hanafiKg: DEFAULT_HANAFI_KG,
    wheatPrice: 1800,          // wheat example price
    wheatTouched: false,
    eid: '2027-03-10',
    ...overrides,
  };
}

describe('compute — Maliki, 1 person, rice', () => {
  it('produces 1 sa, 2.4 kg, and ₦5,300 rounded cash', () => {
    const state = baseState();
    const r = compute(state);

    expect(r.people).toBe(1);
    expect(r.saTotal).toBe(1);
    expect(r.kgTotal).toBe(2.4);
    expect(r.measTotal).toBe(3);         // 1 sa' = 3 dericas
    expect(r.cash).toBe(5280);           // 2.4 kg × ₦2,200
    expect(r.cashRounded).toBe(5300);    // rounded up to nearest ₦50
  });
});

describe('compute — Hanafi, 1 person, wheat', () => {
  it('produces 0.5 sa, 1.875 kg, and ₦3,400 rounded cash', () => {
    const state = baseState({
      school: 'hanafi',
      wheatPrice: 1800,
      hanafiKg: 1.875,
    });
    const r = compute(state);

    expect(r.hanafi).toBe(true);
    expect(r.people).toBe(1);
    expect(r.saTotal).toBe(0.5);
    expect(r.kgTotal).toBe(1.875);
    expect(r.measTotal).toBeNull();
    expect(r.cash).toBe(3375);           // 1.875 × ₦1,800
    expect(r.cashRounded).toBe(3400);
  });
});

describe('compute — optional rows', () => {
  it('excludes optional rows by default', () => {
    const state = baseState({
      counts: { ...defaultCounts(), helpers: 2 },
    });
    const r = compute(state);

    expect(r.people).toBe(1);            // only self
    expect(r.optPeople).toBe(2);         // helpers counted as optional
    expect(r.lines.find((l) => l.id === 'helpers')?.counted).toBe(false);
  });

  it('includes optional rows when includeOptional is true', () => {
    const state = baseState({
      counts: { ...defaultCounts(), helpers: 2 },
      includeOptional: true,
    });
    const r = compute(state);

    expect(r.people).toBe(3);            // self + 2 helpers
    expect(r.lines.find((l) => l.id === 'helpers')?.counted).toBe(true);
  });
});

describe('compute — price unit conversion', () => {
  it('produces the same cost per sa whether priced per kg or per derica', () => {
    const perKg = baseState({ price: 2200, priceUnit: 'kg' });
    const perDerica = baseState({ price: 1760, priceUnit: 'measure' });

    const r1 = compute(perKg);
    const r2 = compute(perDerica);

    // 2.4 kg × ₦2,200 = ₦5,280 (per kg)
    // 3 dericas × ₦1,760 = ₦5,280 (per measure)
    expect(r1.cash).toBe(5280);
    expect(r2.cash).toBe(5280);
    expect(r1.cashRounded).toBe(r2.cashRounded);
  });
});

describe('compute — zero people guard', () => {
  it('returns zero cash, not NaN, when price is null', () => {
    const state = baseState({ price: null });
    const r = compute(state);

    expect(r.people).toBe(1);            // self is always counted
    expect(r.cash).toBe(0);
    expect(r.cashRounded).toBe(0);
    expect(Number.isNaN(r.cash)).toBe(false);
  });
});

describe('compute — all schools × all sa weights', () => {
  it('produces a valid (non-NaN) result for every combination', () => {
    const schools = ['maliki', 'shafii', 'hanbali', 'hanafi'] as const;
    const saWeights = [2.1, 2.4, 3];
    const hanafiWeights = [1.625, 1.875, 2.32];

    for (const school of schools) {
      for (const w of saWeights) {
        for (const hw of hanafiWeights) {
          const r = compute(
            baseState({ school, saWeight: w, hanafiKg: hw }),
          );
          expect(Number.isNaN(r.cash)).toBe(false);
          expect(Number.isNaN(r.kgTotal)).toBe(false);
          expect(r.people).toBeGreaterThanOrEqual(1);
        }
      }
    }
  });
});