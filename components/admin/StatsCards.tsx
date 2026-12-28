// components/admin/StatsCards.tsx
// Four stat cards: visitors, calculations, downloads, conversion.

interface Props {
  visitors: number;
  calculations: number;
  downloads: number;
}

function Card({ label, value, sublabel }: { label: string; value: string; sublabel?: string }) {
  return (
    <div className="rounded-block border border-line bg-surface p-4">
      <p className="text-[0.82rem] font-medium text-muted">{label}</p>
      <p className="mt-1 font-display text-[1.75rem] font-extrabold leading-tight tracking-[-0.02em]">
        {value}
      </p>
      {sublabel && <p className="mt-1 text-[0.8rem] text-muted">{sublabel}</p>}
    </div>
  );
}

export function StatsCards({ visitors, calculations, downloads }: Props) {
  const conversion = calculations > 0 ? (downloads / calculations) * 100 : 0;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Card label="Unique visitors" value={visitors.toLocaleString('en-NG')} />
      <Card label="Calculations" value={calculations.toLocaleString('en-NG')} />
      <Card label="Downloads" value={downloads.toLocaleString('en-NG')} />
      <Card
        label="Download rate"
        value={conversion.toFixed(1) + '%'}
        sublabel="downloads ÷ calculations"
      />
    </div>
  );
}