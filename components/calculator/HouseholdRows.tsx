// components/calculator/HouseholdRows.tsx
'use client';

import { ROWS } from '@/lib/fiqh/constants';
import { ruling } from '@/lib/fiqh/rulings';
import { Stepper } from '@/components/ui/Stepper';
import type { RowId, SchoolId, SaState } from '@/lib/types';

interface Props {
  school: SchoolId;
  counts: SaState['counts'];
  includeOptional: boolean;
  onChangeCount: (id: RowId, n: number) => void;
  onChangeIncludeOptional: (v: boolean) => void;
}

export function HouseholdRows({
  school,
  counts,
  includeOptional,
  onChangeCount,
  onChangeIncludeOptional,
}: Props) {
  return (
    <section
      aria-labelledby="h-house"
      className="rounded-block border border-line bg-surface p-5 md:p-[22px]"
    >
      <h2 id="h-house" className="text-[1.2rem] font-bold">
        Who is in your household?
      </h2>
      <p className="mb-3.5 text-[0.92rem] text-muted">
        You are counted already. Add the people you support. If you are a wife
        whose husband supports you, he pays for you, so use his household.
      </p>

      <div>
        {ROWS.map((row) => {
          const r = ruling(school, row.id);
          const isRequired = r.status === 'required';
          return (
            <div
              key={row.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-t border-line py-3.5 first:border-t-0 sm:grid-cols-[minmax(0,1fr)_auto]"
            >
              <div className="font-semibold">{row.label}</div>
              <Stepper
                value={counts[row.id] ?? 0}
                onChange={(n) => onChangeCount(row.id, n)}
                label={row.label}
              />
              <div className="col-span-2 flex items-start gap-2 text-[0.84rem] text-muted">
                <span
                  className={
                    'mt-px inline-flex flex-none items-center rounded-full px-2.5 py-0.5 text-[0.75rem] font-semibold ' +
                    (isRequired
                      ? 'bg-accent-soft text-accent'
                      : 'border border-line bg-bg text-muted')
                  }
                >
                  {isRequired ? 'Required' : 'Optional'}
                </span>
                <span className="min-w-0">{r.note}</span>
              </div>
            </div>
          );
        })}
      </div>

      <label className="mt-3 flex items-start gap-2.5 border-t border-line pt-3.5 text-[0.92rem]">
        <input
          type="checkbox"
          checked={includeOptional}
          onChange={(e) => onChangeIncludeOptional(e.target.checked)}
          className="mt-0.5 h-5 w-5 flex-none accent-accent"
        />
        <span>
          Also pay for people who are optional under this ruling. They are
          marked <strong>Optional</strong> above and left out of the total unless
          you tick this.
        </span>
      </label>
    </section>
  );
}