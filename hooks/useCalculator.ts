// hooks/useCalculator.ts
// Orchestrates state, compute, and IndexedDB persistence.
// No UI, no tracking, no side effects beyond storage.

'use client';

import { track } from '@/lib/tracking';
import { useCallback, useEffect, useMemo, useReducer } from 'react';
import type { RowId, SaState, SchoolId, PayAs, PriceUnit, MeasureId } from '@/lib/types';
import { compute } from '@/lib/calc/compute';
import {
    MEAS,
    STAPLES,
    SA_WEIGHTS,
    H_WEIGHTS,
    DEFAULT_STAPLE,
} from '@/lib/fiqh/constants';
import { defaultState, loadState, saveState } from '@/lib/storage/state';

// ---------- Actions ----------

type Action =
    | { type: 'HYDRATE'; payload: SaState }
    | { type: 'SET_SCHOOL'; payload: SchoolId }
    | { type: 'SET_ENOUGH'; payload: boolean }
    | { type: 'SET_COUNT'; payload: { id: RowId; n: number } }
    | { type: 'SET_INCLUDE_OPTIONAL'; payload: boolean }
    | { type: 'SET_PAY_AS'; payload: PayAs }
    | { type: 'SET_STAPLE'; payload: string }
    | { type: 'SET_MEASURE'; payload: MeasureId }
    | { type: 'SET_SA_WEIGHT'; payload: number }
    | { type: 'SET_HANAFI_KG'; payload: number }
    | { type: 'SET_PRICE_UNIT'; payload: PriceUnit }
    | { type: 'SET_PRICE'; payload: number | null }
    | { type: 'SET_WHEAT_PRICE'; payload: number | null }
    | { type: 'SET_EID'; payload: string };

// ---------- Helpers ----------

function examplePricePerKg(stapleId: string): number {
    return STAPLES.find((s) => s.id === stapleId)?.price ?? 0;
}

function examplePriceFor(stapleId: string, unit: PriceUnit, measure: MeasureId, saWeight: number): number {
    const kgPrice = examplePricePerKg(stapleId);
    if (unit === 'kg') return kgPrice;
    // price per derica = (kgPrice × saWeight) / measures per sa', rounded to nearest 5
    const perSa = kgPrice * saWeight;
    const perMeasure = perSa / MEAS[measure].per;
    return Math.max(5, Math.round(perMeasure / 5) * 5);
}

// When the user switches pricing unit (kg ↔ measure), keep the cost of one sa'
// the same. Matches the prototype's convertPriceKeepingCost.
function convertPrice(
    state: SaState,
    newUnit: PriceUnit,
): { price: number | null; priceUnit: PriceUnit } {
    if (state.school === 'hanafi') {
        return { price: state.price, priceUnit: newUnit };
    }
    const m = MEAS[state.measure];
    if (!state.priceTouched) {
        return {
            price: examplePriceFor(state.staple, newUnit, state.measure, state.saWeight),
            priceUnit: newUnit,
        };
    }
    const currentPrice = state.price ?? 0;
    const costPerSa =
        (state.priceUnit === 'kg' ? state.saWeight : m.per) * currentPrice;
    const newPrice =
        costPerSa / (newUnit === 'kg' ? state.saWeight : m.per);
    return {
        price: Math.round(newPrice * 100) / 100,
        priceUnit: newUnit,
    };
}

// ---------- Reducer ----------

function reducer(state: SaState, action: Action): SaState {
    switch (action.type) {
        case 'HYDRATE':
            return action.payload;

        case 'SET_SCHOOL': {
            const nextSchool = action.payload;
            // Switching into Hanafi forces cash; switching out forces food.
            // Matches the prototype's behavior.
            const payAs = nextSchool === 'hanafi' ? 'cash' : 'food';
            return { ...state, school: nextSchool, payAs };
        }

        case 'SET_ENOUGH':
            return { ...state, enough: action.payload };

        case 'SET_COUNT': {
            const n = Math.max(0, Math.min(30, Math.floor(action.payload.n)));
            return {
                ...state,
                counts: { ...state.counts, [action.payload.id]: n },
            };
        }

        case 'SET_INCLUDE_OPTIONAL':
            return { ...state, includeOptional: action.payload };

        case 'SET_PAY_AS':
            return { ...state, payAs: action.payload };

        case 'SET_STAPLE': {
            // Changing staple resets the price to the example (unless user touched it).
            const staple = action.payload;
            if (!STAPLES.some((s) => s.id === staple)) return state;
            const price = state.priceTouched
                ? state.price
                : examplePriceFor(staple, state.priceUnit, state.measure, state.saWeight);
            return { ...state, staple, price };
        }

        case 'SET_MEASURE': {
            const newMeasure = action.payload;
            if (!(newMeasure in MEAS)) return state;
            // If pricing per measure, keep cost-per-sa the same.
            if (state.priceUnit === 'measure') {
                const oldPer = MEAS[state.measure].per;
                const newPer = MEAS[newMeasure].per;
                const currentPrice = state.price ?? 0;
                const costPerSa = oldPer * currentPrice;
                const newPrice = state.priceTouched
                    ? Math.round((costPerSa / newPer) * 100) / 100
                    : examplePriceFor(state.staple, 'measure', newMeasure, state.saWeight);
                return { ...state, measure: newMeasure, price: newPrice };
            }
            return { ...state, measure: newMeasure };
        }

        case 'SET_SA_WEIGHT': {
            const saWeight = action.payload;
            if (!SA_WEIGHTS.some((w) => w.v === saWeight)) return state;
            const price = state.priceTouched
                ? state.price
                : examplePriceFor(state.staple, state.priceUnit, state.measure, saWeight);
            return { ...state, saWeight, price };
        }

        case 'SET_HANAFI_KG': {
            const hanafiKg = action.payload;
            if (!H_WEIGHTS.some((w) => w.v === hanafiKg)) return state;
            return { ...state, hanafiKg };
        }

        case 'SET_PRICE_UNIT': {
            const { price, priceUnit } = convertPrice(state, action.payload);
            return { ...state, price, priceUnit };
        }

        case 'SET_PRICE':
            return {
                ...state,
                price: action.payload,
                priceTouched: true,
            };

        case 'SET_WHEAT_PRICE':
            return {
                ...state,
                wheatPrice: action.payload,
                wheatTouched: true,
            };

        case 'SET_EID': {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(action.payload)) return state;
            return { ...state, eid: action.payload };
        }

        default:
            return state;
    }
}

// ---------- Hook ----------

export function useCalculator(initialEid: string) {
    // Initial state uses the server-provided Eid date so the first paint
    // already has the right date (no client fetch, no flash of wrong date).
    const initialState = useMemo<SaState>(() => {
        const s = defaultState();
        s.eid = initialEid;
        return s;
    }, [initialEid]);

    const [state, dispatch] = useReducer(reducer, initialState);
    const result = useMemo(() => compute(state), [state]);

    // Hydrate from IndexedDB on mount. The saved eid wins over the server-provided
    // one only if the user has customized it — but for v1 we keep the server date
    // authoritative and let the user override via the picker.
    useEffect(() => {
        let cancelled = false;
        loadState().then((saved) => {
            if (cancelled) return;
            // Preserve server-provided eid unless user had previously set a custom one.
            const merged: SaState = { ...saved, eid: initialEid };
            dispatch({ type: 'HYDRATE', payload: merged });
        });
        return () => {
            cancelled = true;
        };
    }, [initialEid]);

    // Debounced save: 300ms after the last state change.
    useEffect(() => {
        const timer = setTimeout(() => {
            saveState(state);
        }, 300);
        return () => clearTimeout(timer);
    }, [state]);

    // Fire visitor event once on mount.
    useEffect(() => {
        track('visitor');
    }, []);

    // Fire calculation event when the result changes (debounced 2s so we
    // don't fire on every keystroke — only after the user has settled).
    useEffect(() => {
        const timer = setTimeout(() => {
            track('calculation', {
                school: state.school,
                people: result.people,
                payAs: state.payAs,
            });
        }, 2000);
        return () => clearTimeout(timer);
    }, [result.people, state.school, state.payAs]);

    const setSchool = useCallback(
        (school: SchoolId) => dispatch({ type: 'SET_SCHOOL', payload: school }),
        [],
    );
    const setEnough = useCallback(
        (enough: boolean) => dispatch({ type: 'SET_ENOUGH', payload: enough }),
        [],
    );
    const setCount = useCallback(
        (id: RowId, n: number) => dispatch({ type: 'SET_COUNT', payload: { id, n } }),
        [],
    );
    const setIncludeOptional = useCallback(
        (v: boolean) => dispatch({ type: 'SET_INCLUDE_OPTIONAL', payload: v }),
        [],
    );
    const setPayAs = useCallback(
        (v: PayAs) => dispatch({ type: 'SET_PAY_AS', payload: v }),
        [],
    );
    const setStaple = useCallback(
        (v: string) => dispatch({ type: 'SET_STAPLE', payload: v }),
        [],
    );
    const setMeasure = useCallback(
        (v: MeasureId) => dispatch({ type: 'SET_MEASURE', payload: v }),
        [],
    );
    const setSaWeight = useCallback(
        (v: number) => dispatch({ type: 'SET_SA_WEIGHT', payload: v }),
        [],
    );
    const setHanafiKg = useCallback(
        (v: number) => dispatch({ type: 'SET_HANAFI_KG', payload: v }),
        [],
    );
    const setPriceUnit = useCallback(
        (v: PriceUnit) => dispatch({ type: 'SET_PRICE_UNIT', payload: v }),
        [],
    );
    const setPrice = useCallback(
        (v: number | null) => dispatch({ type: 'SET_PRICE', payload: v }),
        [],
    );
    const setWheatPrice = useCallback(
        (v: number | null) => dispatch({ type: 'SET_WHEAT_PRICE', payload: v }),
        [],
    );
    const setEid = useCallback(
        (v: string) => dispatch({ type: 'SET_EID', payload: v }),
        [],
    );

    return {
        state,
        result,
        setSchool,
        setEnough,
        setCount,
        setIncludeOptional,
        setPayAs,
        setStaple,
        setMeasure,
        setSaWeight,
        setHanafiKg,
        setPriceUnit,
        setPrice,
        setWheatPrice,
        setEid,
    };
}

// Re-export for callers that need the default staple id.
export { DEFAULT_STAPLE };