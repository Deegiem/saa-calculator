// lib/types.ts
// Single source of truth for the shape of data across Sa'a.
// Do not duplicate these types elsewhere — import from here.

// ---------- Primitive unions ----------

export type SchoolId = 'maliki' | 'shafii' | 'hanbali' | 'hanafi';

export type PayAs = 'food' | 'cash';

export type PriceUnit = 'kg' | 'measure';

export type MeasureId = 'derica' | 'tin' | 'mudu';

export type RowId =
  | 'spouse'
  | 'minors'
  | 'adultKids'
  | 'parents'
  | 'others'
  | 'helpers'
  | 'unborn';

export type RulingStatus = 'required' | 'optional';

// ---------- Static data shapes ----------

export interface School {
  name: string;
  blurb: string;
}

export interface Staple {
  id: string;
  name: string;
  price: number; // example price per kg in naira
}

export interface Measure {
  name: string;
  plural: string;
  per: number;   // how many of this measure make one sa'
  label: string; // dropdown label
}

export interface WeightOption {
  v: number;     // kg value
  l: string;     // human-readable label
}

export interface RowDef {
  id: RowId;
  label: string;
  short: string;
}

export interface Ruling {
  status: RulingStatus;
  note: string;
}

// ---------- User state (persisted in IndexedDB) ----------

export interface SaState {
  school: SchoolId;
  enough: boolean;
  counts: Record<RowId, number>;
  includeOptional: boolean;
  payAs: PayAs;
  staple: string;          // staple id
  priceUnit: PriceUnit;
  price: number | null;
  priceTouched: boolean;
  measure: MeasureId;
  saWeight: number;        // one of SA_WEIGHTS[].v
  hanafiKg: number;        // one of H_WEIGHTS[].v
  wheatPrice: number | null;
  wheatTouched: boolean;
  eid: string;             // ISO date YYYY-MM-DD
}

// ---------- Calculation output ----------

export interface CalcLine {
  id: RowId | 'self';
  label: string;
  n: number;
  status: RulingStatus;
  counted: boolean;
}

export interface CalcResult {
  lines: CalcLine[];
  people: number;
  reqPeople: number;
  optPeople: number;
  hanafi: boolean;
  measure: Measure;
  saEach: number;
  kgEach: number;
  measEach: number | null;
  unitPrice: number | null;
  costEach: number;
  saTotal: number;
  kgTotal: number;
  measTotal: number | null;
  cash: number;
  cashRounded: number;
}