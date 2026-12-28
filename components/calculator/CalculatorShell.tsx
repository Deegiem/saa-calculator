// components/calculator/CalculatorShell.tsx
// Orchestrator: holds useCalculator, builds summary, composes all sections.
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useCalculator } from '@/hooks/useCalculator';
import { buildSummary } from '@/lib/calc/summary';
import { Header } from '@/components/layout/Header';
import { PhoneDock } from '@/components/layout/PhoneDock';
import { SchoolPicker } from '@/components/calculator/SchoolPicker';
import { EnoughToggle } from '@/components/calculator/EnoughToggle';
import { HouseholdRows } from '@/components/calculator/HouseholdRows';
import { GiveSection } from '@/components/calculator/GiveSection';
import { TimingSection } from '@/components/calculator/TimingSection';
import { Ledger } from '@/components/calculator/Ledger';
import { MEAS, SCHOOLS } from '@/lib/fiqh/constants';

interface Props {
  eid: string;
}

// Static part: safe to compute on the server. Does not depend on "now".
function staticWhenText(eid: string): string {
  const [y, m, d] = eid.split('-').map(Number);
  const eidDate = new Date(y, m - 1, d);
  const short = eidDate.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  return `Ramadan 1448 is expected to begin around 8 February 2027 · Eid on ${short}`;
}

// Dynamic part: depends on "now". Must run after hydration.
function daysToGo(eid: string): number | null {
  const [y, m, d] = eid.split('-').map(Number);
  const eidDate = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((eidDate.getTime() - today.getTime()) / 86400000);
  return diff > 0 ? diff : null;
}

export function CalculatorShell({ eid }: Props) {
  const {
    state,
    result,
    setSchool,
    setEnough,
    setCount,
    setIncludeOptional,
    setPayAs,
    setStaple,
    setMeasure,
    setSaWeight,
    setHanafiKg,
    setPriceUnit,
    setPrice,
    setWheatPrice,
    setEid,
  } = useCalculator(eid);

  const summary = useMemo(() => buildSummary(state, result), [state, result]);
  // days-to-go: computed after hydration so server and client agree.
  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  useEffect(() => {
    setDaysLeft(daysToGo(state.eid));
  }, [state.eid]);

  // Dock text
  const dockMain = useMemo(() => {
    const m = MEAS[state.measure];
    if (state.payAs === 'cash') {
      return result.costEach > 0
        ? '₦' + result.cashRounded.toLocaleString('en-NG')
        : 'Enter a price';
    }
    if (result.hanafi) {
      return `${result.kgTotal.toFixed(2)} kg wheat`;
    }
    return `${Math.round(result.measTotal ?? 0)} ${result.measTotal === 1 ? m.name : m.plural
      }`;
  }, [state.payAs, state.measure, result]);

  const dockSub = `${result.people}${result.people === 1 ? ' person' : ' people'} · ${SCHOOLS[state.school].name
    }`;

  const handleCopy = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
    } catch {
      // fall through
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch {
      // swallow — the Ledger's copyNote will show the failure message
    }
  };

  return (
    <div className="mx-auto max-w-[1120px]">
      <Header
        whenText={
          staticWhenText(state.eid) +
          (daysLeft !== null ? ` · ${daysLeft} days to go` : '')
        }
      />
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
        <div className="flex min-w-0 flex-col gap-5">
          <SchoolPicker school={state.school} onChange={setSchool} />
          <EnoughToggle enough={state.enough} onChange={setEnough} />
          <HouseholdRows
            school={state.school}
            counts={state.counts}
            includeOptional={state.includeOptional}
            onChangeCount={setCount}
            onChangeIncludeOptional={setIncludeOptional}
          />
          <GiveSection
            state={state}
            setStaple={setStaple}
            setMeasure={setMeasure}
            setSaWeight={setSaWeight}
            setHanafiKg={setHanafiKg}
            setPriceUnit={setPriceUnit}
            setPrice={setPrice}
            setWheatPrice={setWheatPrice}
          />
          <TimingSection
            school={state.school}
            eid={state.eid}
            onChangeEid={setEid}
          />
        </div>

        <Ledger
          state={state}
          result={result}
          setPayAs={setPayAs}
          onCopy={handleCopy}
          summary={summary}
        />
      </div>

      <PhoneDock main={dockMain} sub={dockSub} ledgerId="ledger" />
      <details className="mt-10 rounded-block border border-line bg-surface p-5">
        <summary className="cursor-pointer text-[0.95rem] font-semibold">
          Sources and notes
        </summary>
        <div className="mt-3 text-[0.88rem] leading-[1.6] text-muted">
          <p>
            Sa&apos;a follows published rulings and estimates. It is a calculator, not a fatwa.
            Confirm anything unclear with your local imam.
          </p>
          <ul className="mt-3 list-disc pl-5 space-y-1">
            <li>
              <a
                href="https://islamqa.info/en/answers/49793"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline-offset-2 hover:underline"
              >
                IslamQA — how much is Zakat al-Fitr
              </a>
            </li>
            <li>
              <a
                href="https://www.legit.ng/nigeria/1701442-zakat-ul-fitr-2026-what-how-calculated-receives"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline-offset-2 hover:underline"
              >
                Legit.ng — one sa' is three dericas or 12 milk cups
              </a>
            </li>
            <li>
              <a
                href="https://muslimnews.com.ng/2023/04/20/understanding-zakatul-fitr/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline-offset-2 hover:underline"
              >
                Muslim News Nigeria — one sa' is four mudu
              </a>
            </li>
            <li>
              <a
                href="https://www.dar-alifta.org/en/fatwa/details/6389/calculating-half-a-sa-in-grams-for-zakat-al-fitr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline-offset-2 hover:underline"
              >
                Dar al-Ifta Egypt — half a sa' in grams (Hanafi)
              </a>
            </li>
            <li>
              <a
                href="https://islamqa.org/hanafi/askimam/2850/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline-offset-2 hover:underline"
              >
                Ask Imam — Hanafi half-sa' views
              </a>
            </li>
          </ul>
          <p className="mt-3">
            Example prices are placeholders and are not market data. Always replace them
            with today&apos;s price at your market.
          </p>
        </div>
      </details>
    </div>
  );
}