// components/calculator/SchoolPicker.tsx
'use client';

import { useState } from 'react';
import { SCHOOLS } from '@/lib/fiqh/constants';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Section } from '@/components/ui/Section';
import type { SchoolId } from '@/lib/types';

const OTHER_SCHOOL_IDS: SchoolId[] = ['shafii', 'hanbali', 'hanafi'];

interface Props {
  school: SchoolId;
  onChange: (school: SchoolId) => void;
}

export function SchoolPicker({ school, onChange }: Props) {
  // Show the picker if the user follows anything other than Maliki,
  // so the current selection is always visible. Otherwise collapse it.
  const [showOthers, setShowOthers] = useState<boolean>(school !== 'maliki');

  return (
    <Section
      id="school"
      title="Whose ruling do you follow?"
      lead="Most Nigerian Muslims follow the Maliki school. If your imam rules differently, follow your imam."
    >
      {/* Maliki: the default. Shown as a selectable card. */}
      <button
        type="button"
        onClick={() => onChange('maliki')}
        aria-pressed={school === 'maliki'}
        className={
          'flex w-full items-start gap-3 rounded-field border p-4 text-left transition-colors ' +
          (school === 'maliki'
            ? 'border-accent bg-accent-soft'
            : 'border-line bg-bg hover:border-accent/50')
        }
      >
        <span
          aria-hidden="true"
          className={
            'mt-0.5 inline-flex h-5 w-5 flex-none items-center justify-center rounded-full border-2 ' +
            (school === 'maliki'
              ? 'border-accent bg-accent text-accent-ink'
              : 'border-line bg-bg')
          }
        >
          {school === 'maliki' && (
            <svg viewBox="0 0 20 20" className="h-3 w-3" fill="currentColor">
              <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0z" />
            </svg>
          )}
        </span>
        <span className="min-w-0">
          <span className="block text-[1.05rem] font-semibold">
            {SCHOOLS.maliki.name}
          </span>
          <span className="mt-1 block text-[0.88rem] leading-5 tracking-tight text-muted">
            {SCHOOLS.maliki.blurb}
          </span>
        </span>
      </button>

      {/* Reveal toggle for the other schools */}
      <button
        type="button"
        onClick={() => setShowOthers((v) => !v)}
        aria-expanded={showOthers}
        className="inline-flex min-h-10 items-center gap-1.5 self-start rounded-md px-1 text-[0.88rem] font-medium text-accent underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {showOthers ? 'Hide other schools' : 'Follow another school'}
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={
            'size-3.5 transition-transform duration-200 ' +
            (showOthers ? 'rotate-180' : 'rotate-0')
          }
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m5 8 5 5 5-5" />
        </svg>
      </button>

      {/* Other schools: only shown when expanded */}
      {showOthers && (
        <div className="flex flex-col gap-3">
          <SegmentedControl<SchoolId>
            name="school"
            value={school}
            onChange={onChange}
            ariaLabel="Other schools of fiqh"
            options={OTHER_SCHOOL_IDS.map((id) => ({
              value: id,
              label: SCHOOLS[id].name,
            }))}
          />
          {school !== 'maliki' && (
            <p className="max-w-[60ch] text-[0.88rem] leading-5 text-muted">
              {SCHOOLS[school].blurb}
            </p>
          )}
        </div>
      )}
    </Section>
  );
}