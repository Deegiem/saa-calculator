// components/calculator/Ledger.tsx
'use client';

import { track } from '@/lib/tracking';
import { useRef, useState } from 'react';
import type { CalcResult, SaState } from '@/lib/types';
import { MEAS, stapleById, SCHOOLS } from '@/lib/fiqh/constants';

interface Props {
    state: SaState;
    result: CalcResult;
    setPayAs: (v: 'food' | 'cash') => void;  // ← add this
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

export function Ledger({ state, result, setPayAs, onCopy, summary }: Props) {
    const ledgerRef = useRef<HTMLElement>(null);
    const [downloading, setDownloading] = useState(false);
    const [copyNote, setCopyNote] = useState('');

    const r = result;
    const m = r.measure;
    const hanafi = r.hanafi;
    const priceOk = r.costEach > 0;
    const staple = stapleById(state.staple);

    // Food display (big + sub)
    const foodBig = hanafi
        ? `${num(r.kgTotal, 2)}<small class="ml-1 text-[0.4em] font-semibold text-panel-ink">kg wheat</small>`
        : `${num(r.measTotal ?? 0, 0)}<small class="ml-1 text-[0.4em] font-semibold text-panel-ink">${mname(m, r.measTotal ?? 0)}</small>`;

    const foodSub = hanafi
        ? `${num(r.saTotal, 1)} sa' in all, ½ sa' each. You can give another food of the same value.`
        : `${num(r.saTotal, 0)} sa' in all. About ${kgText(r.kgTotal)} of ${staple.name.toLowerCase()} at ${num(state.saWeight, 1)} kg per sa'.`;

    const cashBig = priceOk ? naira(r.cashRounded) : '—';
    const cashSub = priceOk
        ? `Exact sum ${nairaP(r.cash)}, rounded up to the nearest ₦50 so no one is short.${(hanafi ? !state.wheatTouched : !state.priceTouched) ? ' This uses an example price. Replace it with today\'s price.' : ''}`
        : 'Enter a price to see the cash amount.';

    const foodOr = hanafi
        ? `${num(r.kgTotal, 2)} kg of wheat`
        : `${num(r.measTotal ?? 0, 0)} ${mname(m, r.measTotal ?? 0)} of ${staple.name.toLowerCase()}`;

    const big = state.payAs === 'food' ? foodBig : cashBig;
    const sub = state.payAs === 'food' ? foodSub : cashSub;
    const orLine =
        state.payAs === 'food'
            ? <>Or in cash: <b>{priceOk ? naira(r.cashRounded) : 'enter a price'}</b></>
            : <>Or in food: <b>{foodOr}</b></>;

    const lines = r.lines.map((l) => {
        let amt: string;
        if (!l.counted) amt = 'not counted';
        else if (state.payAs === 'cash')
            amt = priceOk ? naira(l.n * r.costEach) : '—';
        else amt = hanafi
            ? `${num(l.n * r.kgEach, 2)} kg`
            : `${num(l.n * (r.measEach ?? 0), 0)} ${mname(m, l.n * (r.measEach ?? 0))}`;
        return (
            <li
                key={l.id}
                className={`flex justify-between gap-3 text-[0.92rem] ${l.counted ? '' : 'opacity-55'}`}
            >
                <span>
                    {l.label}
                    {l.n > 1 ? ` × ${l.n}` : ''}
                    {l.status === 'optional' ? ' (optional)' : ''}
                </span>
                <span className="whitespace-nowrap text-right font-mono tabular-nums">{amt}</span>
            </li>
        );
    });

    // Working lines
    const w: string[] = [];
    if (hanafi) {
        w.push(`${r.people} ${r.people === 1 ? 'person' : 'people'} × ½ sa' of wheat = ${num(r.saTotal, 1)} sa'`);
        w.push(`${r.people} × ${num(r.kgEach, 3)} kg = ${num(r.kgTotal, 3)} kg`);
        w.push(`${num(r.kgTotal, 3)} kg × ${naira(state.wheatPrice ?? 0)} = ${nairaP(r.cash)}`);
    } else {
        w.push(`${r.people} ${r.people === 1 ? 'person' : 'people'} × 1 sa' = ${num(r.saTotal, 0)} sa'`);
        w.push(`${num(r.saTotal, 0)} × ${r.measEach} ${m.plural} = ${num(r.measTotal ?? 0, 0)} ${m.plural}`);
        w.push(`${num(r.saTotal, 0)} × ${num(state.saWeight, 1)} kg = ${num(r.kgTotal, 1)} kg`);
        if (state.priceUnit === 'kg') {
            w.push(`${num(r.kgTotal, 1)} kg × ${naira(state.price ?? 0)} = ${nairaP(r.cash)}`);
        } else {
            w.push(`${num(r.measTotal ?? 0, 0)} ${m.plural} × ${naira(state.price ?? 0)} = ${nairaP(r.cash)}`);
        }
    }
    if (priceOk) w.push(`Rounded up to ${naira(r.cashRounded)}`);

    const waHref = `https://wa.me/?text=${encodeURIComponent(summary)}`;

    const handleCopy = () => {
        onCopy(summary);
        setCopyNote('Summary copied.');
        setTimeout(() => setCopyNote(''), 3500);
    };

    const handleDownload = async () => {
        if (!ledgerRef.current || downloading) return;
        setDownloading(true);
        try {
            const { downloadSummary } = await import('@/lib/calc/download');
            const ok = await downloadSummary(ledgerRef.current);
            if (ok) {
                setCopyNote('Image downloaded.');
                track('download');
            } else {
                setCopyNote('Could not download image. Try the copy button instead.');
            }
        } catch {
            setCopyNote('Could not download image. Try the copy button instead.');
        } finally {
            setDownloading(false);
            setTimeout(() => setCopyNote(''), 3500);
        }
    };

    return (
        <aside
            id="ledger"
            ref={ledgerRef}
            aria-label="Your Zakatul Fitr"
            className="min-w-0 rounded-panel bg-panel p-[22px] text-panel-ink lg:sticky lg:top-4"
        >
            <div className="mb-3.5 flex items-baseline justify-between gap-3">
                <h2 className="text-[1.05rem] font-bold">Your Zakatul Fitr</h2>
                <span className="font-mono text-[0.82rem] text-panel-muted">
                    {SCHOOLS[state.school].name} · {r.people}
                    {r.people === 1 ? ' person' : ' people'}
                </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Show as">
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
                                    'grid min-h-[44px] place-items-center rounded-field border px-2.5 py-2 text-center text-[0.92rem] font-medium ' +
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

            <div aria-live="polite">
                <div
                    className="mt-4 font-display text-[clamp(2.5rem,7vw,3.6rem)] font-extrabold leading-none tracking-[-0.02em] text-panel-num [overflow-wrap:anywhere]"
                    dangerouslySetInnerHTML={{ __html: big }}
                />
                <p className="mt-2 text-[0.92rem] text-panel-muted">{sub}</p>
            </div>

            <p className="mt-3.5 rounded-field bg-panel-soft px-3 py-2.5 text-[0.9rem]">
                {orLine}
            </p>

            <div className="mt-4 border-t border-dashed border-panel-line pt-3.5">
                <h3 className="mb-2 text-[0.75rem] font-semibold uppercase tracking-[0.09em] text-panel-muted">
                    Who it covers
                </h3>
                <ul className="m-0 flex list-none flex-col gap-1.5 p-0">{lines}</ul>
            </div>

            <div className="mt-4 border-t border-dashed border-panel-line pt-3.5">
                <h3 className="mb-2 text-[0.75rem] font-semibold uppercase tracking-[0.09em] text-panel-muted">
                    The working
                </h3>
                <div className="flex flex-col gap-0.5 font-mono text-[0.8rem] leading-[1.7]">
                    {w.map((line, i) => (
                        <span key={i} className="[overflow-wrap:anywhere]">
                            {line}
                        </span>
                    ))}
                </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2" data-html2canvas-ignore>                <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-11 items-center justify-center rounded-field border border-panel-btn bg-panel-btn px-4 py-2 text-[0.92rem] font-semibold text-panel-btn-ink"
            >
                Copy summary
            </button>
                <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-field border border-panel-line px-4 py-2 text-[0.92rem] font-semibold text-panel-ink"
                >
                    Send on WhatsApp
                </a>
                <button
                    type="button"
                    onClick={handleDownload}
                    disabled={downloading}
                    className="inline-flex min-h-11 items-center justify-center rounded-field border border-panel-line px-4 py-2 text-[0.92rem] font-semibold text-panel-ink disabled:opacity-60"
                >
                    {downloading ? 'Saving…' : 'Download image'}
                </button>
            </div>

            <p className="mt-3 text-[0.78rem] text-panel-muted" role="status" data-html2canvas-ignore>                {copyNote}
            </p>
        </aside>
    );
}