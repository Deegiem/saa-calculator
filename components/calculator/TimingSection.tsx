// components/calculator/TimingSection.tsx
'use client';

import { EID_DATE_OPTIONS } from '@/lib/fiqh/constants';
import { Section, Field, controlClass } from '@/components/ui/Section';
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

interface TimeRow {
  date: string;
  what: string;
  note: string;
  best?: boolean;
  late?: boolean;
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
    { date: early[0], what: 'Earliest you may pay', note: early[1] },
    { date: `${fmtShort(eid)}, morning`, what: 'Best time', note: 'On Eid day, before the Eid prayer.', best: true },
    {
      date: 'After the prayer',
      what: 'Too late for Zakatul Fitr',
      note: 'It counts only as ordinary charity. If you missed it, pay it as soon as you can.',
      late: true,
    },
  ];
}

export function TimingSection({ school, eid, onChangeEid }: Props) {
  const isCustom = !EID_DATE_OPTIONS.some((o) => o.value === eid);
  const rows = buildRows(school, eid);

  return (
    <Section id="when" title="When to pay" lead="Pick the day Eid is announced. It depends on the moon sighting.">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field htmlFor="eidPick" label="Eid day">
          <select
            id="eidPick"
            value={isCustom ? 'custom' : eid}
            onChange={(e) => {
              if (e.target.value === 'custom') return;
              onChangeEid(e.target.value);
            }}
            className={controlClass}
          >
            {EID_DATE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
            <option value="custom">Another date</option>
          </select>
        </Field>

        {isCustom && (
          <Field htmlFor="eidCustom" label="Date of Eid">
            <input
              id="eidCustom"
              type="date"
              value={eid}
              onChange={(e) => {
                if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) onChangeEid(e.target.value);
              }}
              className={controlClass}
            />
          </Field>
        )}
      </div>

      <ol className="mt-6 divide-y divide-line border-y border-line">
        {rows.map((r, i) => (
          <li
            key={i}
            className={`grid grid-cols-[9.5rem_minmax(0,1fr)] gap-x-5 gap-y-1 py-4 max-sm:grid-cols-1 ${r.late ? 'text-muted' : ''}`}
          >
            <div className={`text-[0.92rem] font-medium tabular-nums ${r.best ? 'text-accent' : ''}`}>{r.date}</div>
            <div className="min-w-0">
              <p className="text-[0.95rem]">
                {r.what}
                {r.best && (
                  <span className="ml-2 inline-flex rounded-full bg-accent-soft px-2 py-0.5 align-middle text-[0.72rem] font-medium text-accent">
                    Best
                  </span>
                )}
              </p>
              <p className="mt-0.5 max-w-[56ch] text-[0.86rem] leading-[1.5] text-muted">{r.note}</p>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-5 max-w-[60ch] text-[0.88rem] leading-[1.55] text-muted">
        Give to poor and needy Muslims, not to people you already support.
      </p>
    </Section>
  );
}