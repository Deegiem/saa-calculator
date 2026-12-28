// lib/fiqh/constants.ts
// Static fiqh data for Sa'a. No logic — just typed constants.
// Rulings (per-school per-row) live in lib/fiqh/rulings.ts.

import type {
  SchoolId,
  School,
  Staple,
  Measure,
  MeasureId,
  WeightOption,
  RowDef,
  RowId,
} from '@/lib/types';

// ---------- Schools ----------

export const SCHOOLS: Record<SchoolId, School> = {
  maliki: {
    name: 'Maliki',
    blurb:
      "One sa' of the main local food per person. You pay for your wife and for the dependants you must support. It may be paid one or two days before Eid.",
  },
  shafii: {
    name: "Shafi'i",
    blurb:
      "One sa' of the main local food per person. You pay for everyone in your household you support. Paying from the first day of Ramadan is allowed.",
  },
  hanbali: {
    name: 'Hanbali',
    blurb:
      "One sa' of the main local food per person. You pay for everyone in your household you support. It may be paid one or two days before Eid.",
  },
  hanafi: {
    name: 'Hanafi',
    blurb:
      "Half a sa' of wheat, or its value in cash, per person. You are not required to pay for your wife, adult children or parents.",
  },
};

// ---------- Staple foods ----------
// `price` is an example price per kg in naira. Users replace it with today's price.

export const STAPLES: Staple[] = [
  { id: 'rice', name: 'Rice', price: 2200 },
  { id: 'beans', name: 'Beans', price: 2600 },
  { id: 'garri', name: 'Garri', price: 1400 },
  { id: 'maize', name: 'Maize', price: 1000 },
  { id: 'millet', name: 'Millet or guinea corn', price: 1300 },
  { id: 'elubo', name: 'Yam flour (elubo)', price: 2000 },
  { id: 'wheat', name: 'Wheat', price: 1800 },
  { id: 'dates', name: 'Dates', price: 6500 },
];

// ---------- Measures ----------
// `per` = how many of this measure make one sa'.

export const MEAS: Record<MeasureId, Measure> = {
  derica: {
    name: 'derica',
    plural: 'dericas',
    per: 3,
    label: "Derica (3 per sa')",
  },
  tin: {
    name: 'milk tin',
    plural: 'milk tins',
    per: 14,
    label: "Milk tin (14 per sa')",
  },
  mudu: {
    name: 'mudu',
    plural: 'mudu',
    per: 4,
    label: "Mudu of the Prophet (4 per sa')",
  },
};

// ---------- Sa' weights (Maliki / Shafi'i / Hanbali) ----------

export const SA_WEIGHTS: WeightOption[] = [
  { v: 2.1, l: '2.1 kg (Ibn Uthaymin)' },
  { v: 2.4, l: '2.4 kg (often quoted in Nigeria)' },
  { v: 3, l: '3 kg (Ibn Baz, Standing Committee)' },
];

// ---------- Half-sa' weights (Hanafi) ----------

export const H_WEIGHTS: WeightOption[] = [
  { v: 1.625, l: '1.625 kg (Dar al-Ifta Egypt)' },
  { v: 1.875, l: '1.875 kg (most common view)' },
  { v: 2.32, l: '2.32 kg (Mufti Rasheed Ludhyanwi)' },
];

// ---------- Household rows ----------
// Order matters: this is the order rows appear in the form.

export const ROWS: RowDef[] = [
  { id: 'spouse', label: 'Wife or wives', short: 'Wife' },
  { id: 'minors', label: 'Children not yet adults', short: 'Young children' },
  { id: 'adultKids', label: 'Adult children you still support', short: 'Adult children' },
  { id: 'parents', label: 'Parents you support', short: 'Parents' },
  { id: 'others', label: 'Other relatives, orphans or foster children you support', short: 'Other dependants' },
  { id: 'helpers', label: 'House help or driver who eats from your house', short: 'House help' },
  { id: 'unborn', label: 'Baby not yet born', short: 'Unborn baby' },
];

// ---------- Lookup helpers ----------

export function stapleById(id: string): Staple {
  return STAPLES.find((s) => s.id === id) ?? STAPLES[0];
}

export function schoolById(id: SchoolId): School {
  return SCHOOLS[id];
}

// ---------- Defaults ----------

export const DEFAULT_SCHOOL: SchoolId = 'maliki';
export const DEFAULT_MEASURE: MeasureId = 'derica';
export const DEFAULT_SA_WEIGHT = 2.4;
export const DEFAULT_HANAFI_KG = 1.875;
export const DEFAULT_STAPLE = 'rice';

// Fallback Eid date when KV has no config yet.
// The admin dashboard overrides this. 2027-03-10 is the most-cited
// expected date for Nigeria; the Sultan's announcement is authoritative.
export const FALLBACK_EID_DATE = '2027-03-10';

// Convenience date options for the picker (still tentative until confirmed).
export const EID_DATE_OPTIONS = [
  { value: '2027-03-09', label: 'Tuesday 9 March 2027' },
  { value: '2027-03-10', label: 'Wednesday 10 March 2027' },
];