// components/calculator/CalculatorShell.tsx
// Orchestrator: holds useCalculator, builds summary, composes all sections.
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useCalculator } from '@/hooks/useCalculator';
import { buildSummary } from '@/lib/calc/summary';
import { Header } from '@/components/layout/Header';
import { PhoneDock } from '@/components/layout/PhoneDock';
import { SourcesNote } from '@/components/layout/SourcesNote';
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

function parseEid(eid: string): Date {
  const [y, m, d] = eid.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Static: same on server and client. One short line, e.g. "Eid expected Tue 9 Mar".
function staticWhenText(eid: string): string {
  const short = parseEid(eid).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  return `Eid expected ${short}`;
}

// Dynamic: depends on "now", so it runs after hydration.
function daysToGo(eid: string): number | null {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((parseEid(eid).getTime() - today.getTime()) / 86400000);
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

  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  useEffect(() => {
    setDaysLeft(daysToGo(state.eid));
  }, [state.eid]);

  const dockMain = useMemo(() => {
    const m = MEAS[state.measure];
    if (state.payAs === 'cash') {
      return result.costEach > 0 ? '₦' + result.cashRounded.toLocaleString('en-NG') : 'Add a price';
    }
    if (result.hanafi) return `${result.kgTotal.toFixed(2)} kg wheat`;
    const n = Math.round(result.measTotal ?? 0);
    return `${n} ${n === 1 ? m.name : m.plural}`;
  }, [state.payAs, state.measure, result]);

  const dockSub = `${result.people} ${result.people === 1 ? 'person' : 'people'} · ${SCHOOLS[state.school].name}`;

  const handleCopy = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
    } catch {
      // fall through to the legacy path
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
      // Ledger shows its own failure message
    }
  };

  return (
    <>
      <Header whenText={staticWhenText(state.eid) + (daysLeft !== null ? ` · ${daysLeft} days to go` : '')} />
      <div className="mx-auto max-w-11/12 pb-28 lg:pb-12">

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:gap-12">
          {/* Inputs: one column. Each step is a Section, separated by a hairline. */}
          <div className="flex min-w-0 flex-col gap-8">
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
            <TimingSection school={state.school} eid={state.eid} onChangeEid={setEid} />
          </div>

          {/* The answer stays in view beside the inputs on wide screens. */}
          <div className="min-w-0 lg:sticky lg:top-6">
            <Ledger state={state} result={result} setPayAs={setPayAs} onCopy={handleCopy} summary={summary} />
          </div>
        </div>

        <SourcesNote />
        <PhoneDock main={dockMain} sub={dockSub} ledgerId="ledger" />
      </div>
    </>

  );
}