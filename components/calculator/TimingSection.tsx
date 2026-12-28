// components/calculator/TimingSection.tsx
'use client';

import { EID_DATE_OPTIONS } from '@/lib/fiqh/constants';
import type { SchoolId } from '@/lib/types';

interface Props {
  school: SchoolId;
  eid: string;
  onChangeEid: (iso: string) => void;
}

function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

function fmtShort(d: Date): string {
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

function fmtLong(d: Date): string {
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

interface TimeRow {
  date: string;
  what: string;
  note: string;
}

function buildRows(school: SchoolId, eidIso: string): TimeRow[] {
  const eid = parseDate(eidIso);
  const isShafii = school === 'shafii';
  const isHanafi = school === 'hanafi';
  const early = isShafii
    ? ['From the first day of Ramadan', "The Shafi'i school allows it any time in Ramadan. Closer to Eid is better so it meets the need."]
    : isHanafi
      ? ['Any time is valid', 'Hanafi scholars allow paying even before Ramadan ends. Before the Eid prayer is best.']
      : [fmtShort(addDays(eid, -2)), 'The earliest for the Maliki and Hanbali schools: one or two days before Eid, as the Companions did.'];

  return [
    {
      date: fmtShort(addDays(eid, -3)),
      what: 'Hand it to your mosque or collector by this day',
      note: 'So it can reach families before Eid. Ibn Umar sent his to the collector two or three days early.',
    },
    {
      date: early[0],
      what: 'Earliest you may pay',
      note: early[1],
    },
    {
      date: `${fmtShort(eid)}, morning`,
      what: 'Best time',
      note: 'On Eid day, before the Eid prayer.',
    },
    {
      date: 'After the prayer',
      what: 'Too late for Zakatul Fitr',
      note: 'It counts only as ordinary charity. If you missed it, pay it as soon as you can.',
    },
  ];
}

export function TimingSection({ school, eid, onChangeEid }: Props) {
  const isCustom = !EID_DATE_OPTIONS.some((o) => o.value === eid);
  const rows = buildRows(school, eid);

  return (
    <section
      aria-labelledby="h-when"
      className="rounded-block border border-line bg-surface p-5 md:p-[22px]"
    >
      <h2 id="h-when" className="text-[1.2rem] font-bold">
        When to pay
      </h2>
      <p className="mb-3.5 text-[0.92rem] text-muted">
        Pick the day Eid is announced. It depends on the moon sighting.
      </p>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-x-4 gap-y-3.5">
        <div className="flex min-w-0 flex-col">
          <label className="mb-1.5 block text-[0.9rem] font-semibold" htmlFor="eidPick">
            Eid day
          </label>
          <select
            id="eidPick"
            value={isCustom ? 'custom' : eid}
            onChange={(e) => {
              if (e.target.value === 'custom') return;
              onChangeEid(e.target.value);
            }}
            className="h-11 w-full rounded-field border border-line bg-bg px-3"
          >
            {EID_DATE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
            <option value="custom">Another date</option>
          </select>
        </div>

        {isCustom && (
          <div className="flex min-w-0 flex-col">
            <label className="mb-1.5 block text-[0.9rem] font-semibold" htmlFor="eidCustom">
              Date of Eid
            </label>
            <input
              id="eidCustom"
              type="date"
              value={eid}
              onChange={(e) => {
                if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) {
                  onChangeEid(e.target.value);
                }
              }}
              className="h-11 w-full rounded-field border border-line bg-bg px-3"
            />
          </div>
        )}
      </div>

      <div className="mt-1.5 flex flex-col">
        {rows.map((r, i) => (
          <div
            key={i}
            className="grid grid-cols-[minmax(0,150px)_minmax(0,1fr)] gap-x-4 gap-y-1 border-t border-line py-3 first:border-t-0 max-[480px]:grid-cols-1"
          >
            <div className="font-mono text-[0.86rem] font-medium">{r.date}</div>
            <div className="text-[0.9rem]">
              {r.what}
              <small className="block text-[0.82rem] text-muted">{r.note}</small>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-[0.84rem] text-muted">
        Give to poor and needy Muslims, not to people you already support.
      </p>
    </section>
  );
}