// components/calculator/GiveSection.tsx
'use client';

import { MEAS, SA_WEIGHTS, H_WEIGHTS, STAPLES, stapleById } from '@/lib/fiqh/constants';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { MoneyInput } from '@/components/ui/MoneyInput';
import { Section, Field, Disclosure, controlClass } from '@/components/ui/Section';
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

function ExampleBadge() {
  return (
    <span className="mr-2 inline-flex items-center rounded-full bg-mark-soft px-2 py-0.5 text-[0.72rem] font-medium text-mark-ink">
      Example price
    </span>
  );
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
  const unitName = state.priceUnit === 'kg' ? 'kg' : measure.name;

  if (hanafi) {
    return (
      <Section
        id="give"
        title="What will you give?"
        lead="Hanafi scholars allow paying the value in cash. Give the value of half a sa' of wheat for each person."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field htmlFor="hKg" label="Weight of half a sa' of wheat">
            <select
              id="hKg"
              value={String(state.hanafiKg)}
              onChange={(e) => setHanafiKg(parseFloat(e.target.value))}
              className={controlClass}
            >
              {H_WEIGHTS.map((w) => (
                <option key={w.v} value={String(w.v)}>
                  {w.l}
                </option>
              ))}
            </select>
          </Field>

          <Field
            htmlFor="wprice"
            label="Price of wheat per kg"
            hint={
              <>
                {!state.wheatTouched && <ExampleBadge />}
                {state.wheatTouched ? 'Use the price you actually pay.' : "Replace it with today's price."}
              </>
            }
          >
            <MoneyInput id="wprice" value={state.wheatPrice} onChange={setWheatPrice} />
          </Field>
        </div>

        <p className="mt-5 max-w-[60ch] text-[0.86rem] leading-[1.55] text-muted">
          Another food is fine if its value matches half a sa&apos; of wheat. Dates, barley and raisins are a full
          sa&apos;.
        </p>
      </Section>
    );
  }

  return (
    <Section
      id="give"
      title="What will you give?"
      lead="One sa' of your area's main food for each person, or its value. Maliki, Shafi'i and Hanbali scholars generally ask for food. Many present-day scholars allow cash where it serves the poor better, so follow your imam."
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field htmlFor="staple" label="Main food in your area">
          <select
            id="staple"
            value={state.staple}
            onChange={(e) => setStaple(e.target.value)}
            className={controlClass}
          >
            {STAPLES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>

        <Field htmlFor="measure" label="Measure you use at the market">
          <select
            id="measure"
            value={state.measure}
            onChange={(e) => setMeasure(e.target.value as MeasureId)}
            className={controlClass}
          >
            {(Object.keys(MEAS) as MeasureId[]).map((id) => (
              <option key={id} value={id}>
                {MEAS[id].label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Field labelId="unitLabel" label="I know the price per">
          <SegmentedControl<PriceUnit>
            name="unit"
            value={state.priceUnit}
            onChange={setPriceUnit}
            ariaLabel="Price unit"
            columns={2}
            options={[
              { value: 'kg', label: 'Kilogram' },
              { value: 'measure', label: measure.name.charAt(0).toUpperCase() + measure.name.slice(1) },
            ]}
          />
        </Field>

        <Field
          htmlFor="price"
          label={`Today's price per ${unitName} of ${staple.name.toLowerCase()}`}
          hint={
            <>
              {!state.priceTouched && <ExampleBadge />}
              {state.priceTouched
                ? 'Use the price you actually pay at your market.'
                : "Replace it with today's price at your market."}
            </>
          }
        >
          <MoneyInput id="price" value={state.price} onChange={setPrice} ariaLabel={`Price per ${unitName}`} />
        </Field>
      </div>

      <Disclosure summary="Adjust the weight of one sa'">
        <Field htmlFor="saWeight" label="Weight of one sa'">
          <select
            id="saWeight"
            value={String(state.saWeight)}
            onChange={(e) => setSaWeight(parseFloat(e.target.value))}
            className={`${controlClass} sm:max-w-sm`}
          >
            {SA_WEIGHTS.map((w) => (
              <option key={w.v} value={String(w.v)}>
                {w.l}
              </option>
            ))}
          </select>
        </Field>
        <p className="max-w-[60ch] text-[0.86rem] leading-[1.55] text-muted">
          A sa&apos; measures volume, so its weight changes with the food, and tin sizes differ between markets. If you
          can, weigh one full measure of your food once. When unsure, give the larger amount: giving more is fine,
          giving less is not enough.
        </p>
      </Disclosure>
    </Section>
  );
}