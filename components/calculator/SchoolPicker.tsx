// components/calculator/SchoolPicker.tsx
'use client';

import { SCHOOLS } from '@/lib/fiqh/constants';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import type { SchoolId } from '@/lib/types';

const SCHOOL_IDS: SchoolId[] = ['maliki', 'shafii', 'hanbali', 'hanafi'];

interface Props {
  school: SchoolId;
  onChange: (school: SchoolId) => void;
}

export function SchoolPicker({ school, onChange }: Props) {
  return (
    <section
      aria-labelledby="h-school"
      className="rounded-block border border-line bg-surface p-5 md:p-[22px]"
    >
      <h2 id="h-school" className="text-[1.2rem] font-bold">
        Whose ruling do you follow?
      </h2>
      <p className="mb-3.5 text-[0.92rem] text-muted">
        The schools differ on how much to give and who you pay for. Most Nigerian
        Muslims follow the Maliki school. If your imam rules differently, follow
        your imam.
      </p>

      <SegmentedControl<SchoolId>
        name="school"
        value={school}
        onChange={onChange}
        ariaLabel="School of fiqh"
        options={SCHOOL_IDS.map((id) => ({
          value: id,
          label: SCHOOLS[id].name,
        }))}
      />

      <p className="mt-1.5 text-[0.82rem] text-muted">
        {SCHOOLS[school].blurb}
      </p>
    </section>
  );
}