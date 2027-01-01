// components/calculator/EnoughToggle.tsx
'use client';

import { SegmentedControl } from '@/components/ui/SegmentedControl';

interface Props {
  enough: boolean;
  onChange: (enough: boolean) => void;
}

export function EnoughToggle({ enough, onChange }: Props) {
  return (
    <section
      aria-labelledby="h-enough"
      className="flex flex-col gap-3 rounded-block border border-line bg-surface p-5 md:p-[22px]"
    >
      <h2 id="h-enough" className="text-[1.6rem] font-bold">
        Do you have enough for Eid?
      </h2>
      <p className="text-[0.92rem] leading-5 tracking-tight text-muted">
        Zakatul Fitr is due from a Muslim who has more food than their household
        needs for the day and night of Eid.
      </p>

      <SegmentedControl<'yes' | 'no'>
        name="enough"
        value={enough ? 'yes' : 'no'}
        onChange={(v) => onChange(v === 'yes')}
        ariaLabel="Enough for Eid"
        columns={2}
        options={[
          { value: 'yes', label: 'Yes, I have enough' },
          { value: 'no', label: "No, I'm struggling" },
        ]}
      />

      {!enough && (
        <p
          role="status"
          className="rounded-field font-medium tracking-tighter bg-mark-soft px-3.5 py-3 text-[0.92rem] text-mark-ink"
        >
          Based on this, Zakatul Fitr is not obligatory on you. The sums below
          show what it would be if you choose to give anyway. If you are unsure,
          ask your imam.
        </p>
      )}
    </section>
  );
}