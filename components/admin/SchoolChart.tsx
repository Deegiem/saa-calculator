// components/admin/SchoolChart.tsx
// Simple horizontal bar list. No chart library — just divs.

interface Props {
  schools: Record<string, number>;
}

const ORDER = ['maliki', 'shafii', 'hanbali', 'hanafi'];
const LABELS: Record<string, string> = {
  maliki: 'Maliki',
  shafii: "Shafi'i",
  hanbali: 'Hanbali',
  hanafi: 'Hanafi',
};

export function SchoolChart({ schools }: Props) {
  const total = Object.values(schools).reduce((s, n) => s + n, 0);

  if (total === 0) {
    return (
      <p className="text-[0.9rem] text-muted">No calculations yet.</p>
    );
  }

  // Order so all four schools appear even at 0, but hide unknowns.
  const keys = Array.from(new Set([...ORDER, ...Object.keys(schools)])).filter(
    (k) => schools[k] !== undefined,
  );

  return (
    <ul className="flex flex-col gap-2">
      {keys.map((k) => {
        const n = schools[k] ?? 0;
        const pct = total > 0 ? (n / total) * 100 : 0;
        return (
          <li key={k} className="grid grid-cols-[80px_1fr_60px] items-center gap-3">
            <span className="text-[0.9rem] font-medium">{LABELS[k] ?? k}</span>
            <span className="relative h-5 overflow-hidden rounded bg-accent-soft">
              <span
                className="absolute inset-y-0 left-0 bg-accent"
                style={{ width: `${pct}%` }}
              />
            </span>
            <span className="text-right font-mono text-[0.85rem] tabular-nums">
              {n.toLocaleString('en-NG')}
            </span>
          </li>
        );
      })}
    </ul>
  );
}