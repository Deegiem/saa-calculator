// components/calculator/GiveSection.tsx
'use client';

import { useMemo } from 'react';
import { MEAS, SA_WEIGHTS, H_WEIGHTS, STAPLES, stapleById } from '@/lib/fiqh/constants';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { MoneyInput } from '@/components/ui/MoneyInput';
import type { MeasureId, PriceUnit, SaState } from '@/lib/types';

interface Props {
  state: SaState;
  setStaple: (v: string) => void;
  setMeasure: (v: MeasureId) => void;
  setSaWeight: (v: number) => void;
  setHanafiKg: (v: number) => void;
  setPriceUnit: (v: PriceUnit) => void;
  setPrice: (v: number | null) => void;
  setWheatPrice: (v: number | null) => void;
}

export function GiveSection({
  state,
  setStaple,
  setMeasure,
  setSaWeight,
  setHanafiKg,
  setPriceUnit,
  setPrice,
  setWheatPrice,
}: Props) {
  const hanafi = state.school === 'hanafi';
  const measure = MEAS[state.measure];
  const staple = stapleById(state.staple);

  const leadText = useMemo(() => {
    if (hanafi) {
      return "Hanafi scholars allow paying the value in cash. Give the value of half a sa' of wheat for each person.";
    }
    return "Give one sa' of your area's main food for each person, or its value. The Maliki, Shafi'i and Hanbali schools generally ask for food. Many present-day scholars allow cash where it serves the poor better, so follow your imam.";
  }, [hanafi]);

  return (
    <section
      aria-labelledby="h-give"
      className="rounded-block border border-line bg-surface p-5 md:p-[22px]"
    >
      <h2 id="h-give" className="text-[1.2rem] font-bold">
        What will you give?
      </h2>
      <p className="mb-3.5 text-[0.92rem] text-muted">{leadText}</p>

      {!hanafi && (
        <div>
          <div className="mt-3.5 grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-x-4 gap-y-3.5">
            <div className="flex min-w-0 flex-col">
              <label className="mb-1.5 block text-[0.9rem] font-semibold" htmlFor="staple">
                Main food in your area
              </label>
              <select
                id="staple"
                value={state.staple}
                onChange={(e) => setStaple(e.target.value)}
                className="h-11 w-full rounded-field border border-line bg-bg px-3"
              >
                {STAPLES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex min-w-0 flex-col">
              <label className="mb-1.5 block text-[0.9rem] font-semibold" htmlFor="measure">
                Measure you use at the market
              </label>
              <select
                id="measure"
                value={state.measure}
                onChange={(e) => setMeasure(e.target.value as MeasureId)}
                className="h-11 w-full rounded-field border border-line bg-bg px-3"
              >
                {(Object.keys(MEAS) as MeasureId[]).map((id) => (
                  <option key={id} value={id}>
                    {MEAS[id].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex min-w-0 flex-col">
              <label className="mb-1.5 block text-[0.9rem] font-semibold" htmlFor="saWeight">
                Weight of one sa&apos;
              </label>
              <select
                id="saWeight"
                value={String(state.saWeight)}
                onChange={(e) => setSaWeight(parseFloat(e.target.value))}
                className="h-11 w-full rounded-field border border-line bg-bg px-3"
              >
                {SA_WEIGHTS.map((w) => (
                  <option key={w.v} value={String(w.v)}>
                    {w.l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-x-4 gap-y-3.5">
            <div className="flex min-w-0 flex-col">
              <span className="mb-1.5 block text-[0.9rem] font-semibold" id="unitLabel">
                I know the price per
              </span>
              <SegmentedControl<PriceUnit>
                name="unit"
                value={state.priceUnit}
                onChange={setPriceUnit}
                ariaLabel="Price unit"
                columns={2}
                options={[
                  { value: 'kg', label: 'Kilogram' },
                  {
                    value: 'measure',
                    label: measure.name.charAt(0).toUpperCase() + measure.name.slice(1),
                  },
                ]}
              />
            </div>

            <div className="flex min-w-0 flex-col">
              <label className="mb-1.5 block text-[0.9rem] font-semibold" htmlFor="price">
                Today&apos;s price per {state.priceUnit === 'kg' ? 'kg' : measure.name} of{' '}
                {staple.name.toLowerCase()}
              </label>
              <MoneyInput
                id="price"
                value={state.price}
                onChange={setPrice}
                ariaLabel={`Price per ${state.priceUnit === 'kg' ? 'kg' : measure.name}`}
              />
              <p className="mt-1.5 text-[0.82rem] text-muted">
                <span
                  className="mr-2 inline-flex items-center rounded-full bg-mark-soft px-2 py-0.5 text-[0.75rem] font-semibold text-mark-ink"
                  style={{ display: state.priceTouched ? 'none' : undefined }}
                >
                  Example price
                </span>
                {state.priceTouched
                  ? 'Use the price you actually pay at your market.'
                  : "Replace it with today's price at your market."}
              </p>
            </div>
          </div>

          <p className="mt-3.5 text-[0.82rem] text-muted">
            A sa&apos; is a measure of volume, so its weight changes with the food.
            Tin sizes also differ between markets. If you can, weigh one full
            measure of your food once. When unsure, give the larger amount: giving
            more is fine, giving less is not enough.
          </p>
        </div>
      )}

      {hanafi && (
        <div>
          <div className="mt-3.5 grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-x-4 gap-y-3.5">
            <div className="flex min-w-0 flex-col">
              <label className="mb-1.5 block text-[0.9rem] font-semibold" htmlFor="hKg">
                Weight of half a sa&apos; of wheat
              </label>
              <select
                id="hKg"
                value={String(state.hanafiKg)}
                onChange={(e) => setHanafiKg(parseFloat(e.target.value))}
                className="h-11 w-full rounded-field border border-line bg-bg px-3"
              >
                {H_WEIGHTS.map((w) => (
                  <option key={w.v} value={String(w.v)}>
                    {w.l}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex min-w-0 flex-col">
              <label className="mb-1.5 block text-[0.9rem] font-semibold" htmlFor="wprice">
                Price of wheat per kg
              </label>
              <MoneyInput id="wprice" value={state.wheatPrice} onChange={setWheatPrice} />
              <p className="mt-1.5 text-[0.82rem] text-muted">
                <span
                  className="mr-2 inline-flex items-center rounded-full bg-mark-soft px-2 py-0.5 text-[0.75rem] font-semibold text-mark-ink"
                  style={{ display: state.wheatTouched ? 'none' : undefined }}
                >
                  Example price
                </span>
                Replace it with today&apos;s price.
              </p>
            </div>
          </div>

          <p className="mt-3.5 text-[0.82rem] text-muted">
            Hanafi view: half a sa&apos; of wheat or flour, or its value. Dates,
            barley and raisins are a full sa&apos;. Another food is fine if its
            value matches half a sa&apos; of wheat.
          </p>
        </div>
      )}
    </section>
  );
}