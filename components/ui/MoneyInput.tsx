// components/ui/MoneyInput.tsx
'use client';

interface Props {
  value: number | null;
  onChange: (value: number | null) => void;
  id?: string;
  ariaLabel?: string;
}

export function MoneyInput({ value, onChange, id, ariaLabel }: Props) {
  return (
    <div className="flex items-stretch">
      <span
        aria-hidden="true"
        className="flex items-center rounded-l-field border border-r-0 border-line bg-accent-soft px-3 font-semibold text-accent"
      >
        ₦
      </span>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min="0"
        step="any"
        value={value ?? ''}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === '') {
            onChange(null);
            return;
          }
          const n = parseFloat(raw);
          onChange(isNaN(n) || n < 0 ? 0 : n);
        }}
        aria-label={ariaLabel}
        className="h-11 w-full rounded-r-field border border-line bg-bg px-3 font-mono tabular-nums"
      />
    </div>
  );
}