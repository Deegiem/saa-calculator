// components/calculator/SchoolPicker.tsx
'use client';

import { SCHOOLS } from '@/lib/fiqh/constants';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Section } from '@/components/ui/Section';
import type { SchoolId } from '@/lib/types';

const SCHOOL_IDS: SchoolId[] = ['maliki', 'shafii', 'hanbali', 'hanafi'];

interface Props {
  school: SchoolId;
  onChange: (school: SchoolId) => void;
}

export function SchoolPicker({ school, onChange }: Props) {
  return (
    <Section
      id="school"
      title="Whose ruling do you follow?"
      lead="The schools differ on how much to give and who you pay for. Most Nigerian Muslims follow the Maliki school. If your imam rules differently, follow your imam."
    >
      <SegmentedControl<SchoolId>
        name="school"
        value={school}
        onChange={onChange}
        ariaLabel="School of fiqh"
        options={SCHOOL_IDS.map((id) => ({ value: id, label: SCHOOLS[id].name }))}
      />
      <p className="mt-3 max-w-[60ch] text-[0.88rem] leading-[1.55] text-muted">{SCHOOLS[school].blurb}</p>
    </Section>
  );
}