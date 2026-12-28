// components/ui/SegmentedControl.tsx
'use client';

import type { ReactNode } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

interface Props<T extends string> {
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: SegmentedOption<T>[];
  ariaLabel: string;
  /** Optional: use 2-column layout for short option lists */
  columns?: 2 | 'auto';
}

export function SegmentedControl<T extends string>({
  name,
  value,
  onChange,
  options,
  ariaLabel,
  columns = 'auto',
}: Props<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={
        columns === 2
          ? 'grid grid-cols-2 gap-1.5'
          : 'grid grid-cols-[repeat(auto-fit,minmax(104px,1fr))] gap-1.5'
      }
    >
      {options.map((opt) => {
        const checked = opt.value === value;
        return (
          <label key={opt.value} className="relative block">
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={checked}
              disabled={opt.disabled}
              onChange={() => onChange(opt.value)}
              className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
            <span
              className={
                'flex min-h-11 items-center justify-center rounded-field border px-2.5 py-2 text-center text-[0.92rem] font-medium transition-colors ' +
                (checked
                  ? 'border-accent bg-accent text-accent-ink font-semibold'
                  : 'border-line bg-bg text-ink hover:border-accent/50') +
                ' peer-focus-visible:outline-3 peer-focus-visible:outline-mark peer-focus-visible:outline-offset-2'
              }
            >
              {opt.label}
            </span>
          </label>
        );
      })}
    </div>
  );
}