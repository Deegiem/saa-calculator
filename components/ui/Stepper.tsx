// components/ui/Stepper.tsx
'use client';

interface Props {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label: string;
}

export function Stepper({ value, onChange, min = 0, max = 30, label }: Props) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n));

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        aria-label={`One fewer: ${label}`}
        className="h-11 w-11 rounded-field border border-line bg-bg text-[1.3rem] leading-none transition-colors hover:bg-accent-soft active:bg-accent-soft"
      >
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10);
          onChange(clamp(isNaN(n) ? 0 : n));
        }}
        aria-label={label}
        className="h-11 w-14 rounded-field border border-line bg-bg px-1 text-center font-mono tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        aria-label={`One more: ${label}`}
        className="h-11 w-11 rounded-field border border-line bg-bg text-[1.3rem] leading-none transition-colors hover:bg-accent-soft active:bg-accent-soft"
      >
        +
      </button>
    </div>
  );
}