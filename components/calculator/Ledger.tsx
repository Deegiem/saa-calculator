// components/calculator/Ledger.tsx
'use client';

import { track } from '@/lib/tracking';
import { useRef, useState } from 'react';
import type { CalcResult, SaState } from '@/lib/types';
import { stapleById, SCHOOLS } from '@/lib/fiqh/constants';

interface Props {
  state: SaState;
  result: CalcResult;
  setPayAs: (v: 'food' | 'cash') => void;
  onCopy: (summary: string) => void;
  summary: string;
}

function num(n: number, d = 2): string {
  return n.toLocaleString('en-NG', { maximumFractionDigits: d });
}
function naira(n: number): string {
  return '₦' + Math.round(n).toLocaleString('en-NG');
}
function nairaP(n: number): string {
  return '₦' + num(n, 2);
}
function kgText(n: number): string {
  return num(n, 1) + ' kg';
}
function mname(m: { name: string; plural: string }, n: number): string {
  return n === 1 ? m.name : m.plural;
}

const focus =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-panel-ink';

function Label({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.09em] text-panel-muted">{children}</h3>
  );
}

export function Ledger({ state, result, setPayAs, onCopy, summary }: Props) {
  const ledgerRef = useRef<HTMLElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copyNote, setCopyNote] = useState('');

  const r = result;
  const m = r.measure;
  const hanafi = r.hanafi;
  const priceOk = r.costEach > 0;
  const staple = stapleById(state.staple);
  const usingExample = priceOk && (hanafi ? !state.wheatTouched : !state.priceTouched);
  const food = state.payAs === 'food';

  // The headline answer: a value and, for food, its unit.
  const foodValue = hanafi ? num(r.kgTotal, 2) : num(r.measTotal ?? 0, 0);
  const foodUnit = hanafi ? 'kg wheat' : mname(m, r.measTotal ?? 0);
  const bigValue = food ? foodValue : priceOk ? naira(r.cashRounded) : '—';
  const bigUnit = food ? foodUnit : '';

  const foodSub = hanafi
    ? `${num(r.saTotal, 1)} sa' in all, ½ sa' each. You can give another food of the same value.`
    : `${num(r.saTotal, 0)} sa' in all. About ${kgText(r.kgTotal)} of ${staple.name.toLowerCase()} at ${num(state.saWeight, 1)} kg per sa'.`;
  const cashSub = priceOk
    ? `Exact sum ${nairaP(r.cash)}, rounded up to the nearest ₦50 so no one is short.`
    : 'Enter a price to see the cash amount.';

  const foodOr = hanafi
    ? `${num(r.kgTotal, 2)} kg of wheat`
    : `${num(r.measTotal ?? 0, 0)} ${mname(m, r.measTotal ?? 0)} of ${staple.name.toLowerCase()}`;

  const lines = r.lines.map((l) => {
    let amt: string;
    if (!l.counted) amt = 'not counted';
    else if (!food) amt = priceOk ? naira(l.n * r.costEach) : '—';
    else
      amt = hanafi
        ? `${num(l.n * r.kgEach, 2)} kg`
        : `${num(l.n * (r.measEach ?? 0), 0)} ${mname(m, l.n * (r.measEach ?? 0))}`;
    return (
      <li key={l.id} className={`flex justify-between gap-4 text-[0.92rem] ${l.counted ? '' : 'text-panel-muted'}`}>
        <span className="min-w-0">
          {l.label}
          {l.n > 1 ? ` × ${l.n}` : ''}
          {l.status === 'optional' && <span className="text-panel-muted"> (optional)</span>}
        </span>
        <span className="whitespace-nowrap text-right font-mono tabular-nums">{amt}</span>
      </li>
    );
  });

  // The working: one line per step. Price steps appear only once there is a price.
  const w: string[] = [];
  if (hanafi) {
    w.push(`${r.people} ${r.people === 1 ? 'person' : 'people'} × ½ sa' of wheat = ${num(r.saTotal, 1)} sa'`);
    w.push(`${r.people} × ${num(r.kgEach, 3)} kg = ${num(r.kgTotal, 3)} kg`);
    if (priceOk) w.push(`${num(r.kgTotal, 3)} kg × ${naira(state.wheatPrice ?? 0)} = ${nairaP(r.cash)}`);
  } else {
    w.push(`${r.people} ${r.people === 1 ? 'person' : 'people'} × 1 sa' = ${num(r.saTotal, 0)} sa'`);
    w.push(`${num(r.saTotal, 0)} × ${r.measEach} ${m.plural} = ${num(r.measTotal ?? 0, 0)} ${m.plural}`);
    w.push(`${num(r.saTotal, 0)} × ${num(state.saWeight, 1)} kg = ${num(r.kgTotal, 1)} kg`);
    if (priceOk) {
      w.push(
        state.priceUnit === 'kg'
          ? `${num(r.kgTotal, 1)} kg × ${naira(state.price ?? 0)} = ${nairaP(r.cash)}`
          : `${num(r.measTotal ?? 0, 0)} ${m.plural} × ${naira(state.price ?? 0)} = ${nairaP(r.cash)}`,
      );
    }
  }
  if (priceOk) w.push(`Rounded up to ${naira(r.cashRounded)}`);

  const waHref = `https://wa.me/?text=${encodeURIComponent(summary)}`;

  const flash = (msg: string) => {
    setCopyNote(msg);
    setTimeout(() => setCopyNote(''), 3500);
  };

  const handleCopy = () => {
    onCopy(summary);
    flash('Summary copied.');
  };

  const handleDownload = async () => {
    if (!ledgerRef.current || downloading) return;
    setDownloading(true);
    try {
      const { downloadSummary } = await import('@/lib/calc/download');
      const ok = await downloadSummary(ledgerRef.current);
      if (ok) {
        flash('Image downloaded.');
        track('download');
      } else {
        flash('Could not download the image. Try the copy button instead.');
      }
    } catch {
      flash('Could not download the image. Try the copy button instead.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <aside
      id="ledger"
      ref={ledgerRef}
      aria-label="Your Zakatul Fitr"
      className="min-w-0 scroll-mt-4 rounded-panel bg-panel p-6 text-panel-ink"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-[1.1rem] font-semibold">Your Zakatul Fitr</h2>
        <span className="text-[0.82rem] text-panel-muted">
          {SCHOOLS[state.school].name} · {r.people} {r.people === 1 ? 'person' : 'people'}
        </span>
      </div>

      {/* Food or cash: one choice, one answer. */}
      <div className="mt-5 grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Show the amount as">
        {(['food', 'cash'] as const).map((v) => {
          const checked = state.payAs === v;
          return (
            <label key={v} className="relative block">
              <input
                type="radio"
                name="payas"
                value={v}
                checked={checked}
                onChange={() => setPayAs(v)}
                className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
              <span
                className={
                  'grid min-h-11 place-items-center rounded-field border px-2.5 text-center text-[0.92rem] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-panel-ink ' +
                  (checked
                    ? 'border-panel-btn bg-panel-btn font-semibold text-panel-btn-ink'
                    : 'border-panel-line bg-panel-soft text-panel-ink')
                }
              >
                {v === 'food' ? 'In food' : 'In cash'}
              </span>
            </label>
          );
        })}
      </div>

      {/* The answer */}
      <div aria-live="polite" className="mt-6">
        <p className="font-display text-[clamp(2.5rem,7vw,3.5rem)] font-semibold leading-none tracking-[-0.02em] text-panel-num tabular-nums [overflow-wrap:anywhere]">
          {bigValue}
          {bigUnit && <span className="ml-2 text-[0.38em] font-medium tracking-normal text-panel-ink">{bigUnit}</span>}
        </p>
        <p className="mt-3 text-[0.92rem] leading-[1.55] text-panel-muted">{food ? foodSub : cashSub}</p>
      </div>

      <p className="mt-4 rounded-field bg-panel-soft px-3.5 py-3 text-[0.92rem]">
        {food ? (
          <>
            Or in cash: <b className="font-semibold">{priceOk ? naira(r.cashRounded) : 'enter a price'}</b>
          </>
        ) : (
          <>
            Or in food: <b className="font-semibold">{foodOr}</b>
          </>
        )}
      </p>

      {usingExample && (
        <p className="mt-9 rounded-field bg-mark-soft px-3.5 py-2.5 text-[0.84rem] leading-[1.5] text-mark-ink">
          The cash figure uses an example price. Enter today&apos;s price at your market for the real amount.
        </p>
      )}

      <div className="mt-6 border-t border-dashed border-panel-line pt-5">
        <Label>Who it covers</Label>
        <ul className="flex flex-col gap-2">{lines}</ul>
      </div>

      <div className="mt-6 border-t border-dashed border-panel-line pt-5">
        <Label>The working</Label>
        <ol className="flex flex-col gap-0.5 font-mono text-[0.8rem] leading-[1.7] text-panel-muted">
          {w.map((line, i) => (
            <li key={i} className="[overflow-wrap:anywhere]">
              {line}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2" data-html2canvas-ignore>
        <button
          type="button"
          onClick={handleCopy}
          className={`col-span-2 inline-flex min-h-11 items-center justify-center rounded-field border border-panel-btn bg-panel-btn px-4 text-[0.92rem] font-semibold text-panel-btn-ink ${focus}`}
        >
          Copy summary
        </button>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex min-h-11 items-center justify-center rounded-field border border-panel-line px-3 text-[0.9rem] font-medium text-panel-ink ${focus}`}
        >
          Send on WhatsApp
        </a>
        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className={`inline-flex min-h-11 items-center justify-center rounded-field border border-panel-line px-3 text-[0.9rem] font-medium text-panel-ink disabled:opacity-60 ${focus}`}
        >
          {downloading ? 'Saving…' : 'Download image'}
        </button>
      </div>

      <p className="mt-3 min-h-[1.25rem] text-[0.8rem] text-panel-muted" role="status" data-html2canvas-ignore>
        {copyNote}
      </p>
    </aside>
  );
}