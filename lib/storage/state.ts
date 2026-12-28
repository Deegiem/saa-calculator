// lib/storage/state.ts
// Load and save the user's SaState to IndexedDB.
// Handles migration from older schemas and validation of loaded data.

import type { SaState } from '@/lib/types';
import {
  DEFAULT_HANAFI_KG,
  DEFAULT_MEASURE,
  DEFAULT_SA_WEIGHT,
  DEFAULT_SCHOOL,
  DEFAULT_STAPLE,
  FALLBACK_EID_DATE,
  MEAS,
  SA_WEIGHTS,
  H_WEIGHTS,
  SCHOOLS,
  STAPLES,
} from '@/lib/fiqh/constants';
import { defaultCounts } from '@/lib/calc/compute';
import { getDb } from '@/lib/storage/db';

const STATE_KEY = 'current';

// Build a fresh state with sensible defaults.
// Used on first visit and as the fallback if loading fails or validation rejects.
export function defaultState(): SaState {
  return {
    school: DEFAULT_SCHOOL,
    enough: true,
    counts: defaultCounts(),
    includeOptional: false,
    payAs: 'food',
    staple: DEFAULT_STAPLE,
    priceUnit: 'kg',
    price: STAPLES.find((s) => s.id === DEFAULT_STAPLE)?.price ?? 0,
    priceTouched: false,
    measure: DEFAULT_MEASURE,
    saWeight: DEFAULT_SA_WEIGHT,
    hanafiKg: DEFAULT_HANAFI_KG,
    wheatPrice: STAPLES.find((s) => s.id === 'wheat')?.price ?? 0,
    wheatTouched: false,
    eid: FALLBACK_EID_DATE,
  };
}

// Validate a loaded state. Returns a valid SaState or null if the input
// is missing required fields or has values the app can't handle.
function validate(raw: unknown): SaState | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;

  // Required fields with type checks.
  if (typeof o.school !== 'string' || !(o.school in SCHOOLS)) return null;
  if (typeof o.enough !== 'boolean') return null;
  if (typeof o.includeOptional !== 'boolean') return null;
  if (o.payAs !== 'food' && o.payAs !== 'cash') return null;
  if (typeof o.staple !== 'string') return null;
  if (o.priceUnit !== 'kg' && o.priceUnit !== 'measure') return null;
  if (o.price !== null && typeof o.price !== 'number') return null;
  if (typeof o.priceTouched !== 'boolean') return null;
  if (typeof o.measure !== 'string' || !(o.measure in MEAS)) return null;
  if (typeof o.saWeight !== 'number') return null;
  if (!SA_WEIGHTS.some((w) => w.v === o.saWeight)) return null;
  if (typeof o.hanafiKg !== 'number') return null;
  if (!H_WEIGHTS.some((w) => w.v === o.hanafiKg)) return null;
  if (o.wheatPrice !== null && typeof o.wheatPrice !== 'number') return null;
  if (typeof o.wheatTouched !== 'boolean') return null;
  if (typeof o.eid !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.eid)) return null;

  // counts: every RowId key must be a non-negative integer.
  if (!o.counts || typeof o.counts !== 'object') return null;
  const countsRaw = o.counts as Record<string, unknown>;
  const counts = defaultCounts();
  for (const key of Object.keys(counts)) {
    const v = countsRaw[key];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) {
      counts[key as keyof typeof counts] = 0;
    } else {
      counts[key as keyof typeof counts] = Math.min(30, Math.floor(v));
    }
  }

  return {
    school: o.school as SaState['school'],
    enough: o.enough,
    counts,
    includeOptional: o.includeOptional,
    payAs: o.payAs,
    staple: o.staple,
    priceUnit: o.priceUnit,
    price: o.price,
    priceTouched: o.priceTouched,
    measure: o.measure as SaState['measure'],
    saWeight: o.saWeight,
    hanafiKg: o.hanafiKg,
    wheatPrice: o.wheatPrice,
    wheatTouched: o.wheatTouched,
    eid: o.eid,
  };
}

// Load the current state. Returns defaultState() if no saved state exists,
// or if the saved state fails validation.
export async function loadState(): Promise<SaState> {
  try {
    const db = await getDb();
    const raw = await db.get('state', STATE_KEY);
    if (!raw) return defaultState();

    const validated = validate(raw);
    if (!validated) return defaultState();

    // Staple id might be stale if we ever remove a staple from STAPLES.
    // Fall back to the default if the saved id is no longer known.
    if (!STAPLES.some((s) => s.id === validated.staple)) {
      validated.staple = DEFAULT_STAPLE;
    }

    return validated;
  } catch {
    // IndexedDB unavailable (private browsing, quota, etc.).
    // Return defaults so the calculator still works, even without persistence.
    return defaultState();
  }
}

// Save the state. Fire-and-forget: errors are swallowed so a storage failure
// never breaks the calculator. The user's current session continues to work.
export async function saveState(state: SaState): Promise<void> {
  try {
    const db = await getDb();
    await db.put('state', state, STATE_KEY);
  } catch {
    // Silent failure. The in-memory state is still valid; the user just
    // loses persistence until the next successful save.
  }
}