// components/calculator/HouseholdRows.tsx
'use client';

import { ROWS } from '@/lib/fiqh/constants';
import { ruling } from '@/lib/fiqh/rulings';
import { Stepper } from '@/components/ui/Stepper';
import { Section } from '@/components/ui/Section';
import type { RowId, SchoolId, SaState } from '@/lib/types';

interface Props {
  school: SchoolId;
  counts: SaState['counts'];
  includeOptional: boolean;
  onChangeCount: (id: RowId, n: number) => void;
  onChangeIncludeOptional: (v: boolean) => void;
}

export function HouseholdRows({ school, counts, includeOptional, onChangeCount, onChangeIncludeOptional }: Props) {
  return (
    <Section
      id="house"
      title="Who is in your household?"
      lead="You are counted already. Add the people you support. If your husband supports you, he pays for you, so use his household."
    >
      <ul className="divide-y divide-line border-y border-line">
        {ROWS.map((row) => {
          const r = ruling(school, row.id);
          const isRequired = r.status === 'required';
          return (
            <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-4">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="font-semibold">{row.label}</span>
                <span
                  className={
                    'inline-flex flex-none items-center rounded-full px-2 py-0.5 text-[0.72rem] font-medium ' +
                    (isRequired ? 'bg-accent-soft text-accent' : 'border border-line text-muted')
                  }
                >
                  {isRequired ? 'Required' : 'Optional'}
                </span>
              </div>
              <div className="row-span-2 self-center">
                <Stepper
                  value={counts[row.id] ?? 0}
                  onChange={(n) => onChangeCount(row.id, n)}
                  label={row.label}
                />
              </div>
              <p className="max-w-[56ch] text-[0.86rem] leading-normal tracking-tight text-muted">{r.note}</p>
            </li>
          );
        })}
      </ul>

      <label className="mt-5 flex min-h-11 cursor-pointer items-start gap-3 text-[0.92rem] leading-[1.5]">
        <input
          type="checkbox"
          checked={includeOptional}
          onChange={(e) => onChangeIncludeOptional(e.target.checked)}
          className="mt-0.5 size-5 flex-none accent-accent"
        />
        <span>
          <span className="font-medium">Also pay for the people marked Optional.</span>
          <span className="block text-muted">They are left out of the total unless you tick this.</span>
        </span>
      </label>
    </Section>
  );
}