// components/admin/EidDateEditor.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { EID_DATE_OPTIONS } from '@/lib/fiqh/constants';

interface Props {
  initialDate: string;
  initialConfirmed: boolean;
  initialSource: 'kv' | 'fallback';
}

export function EidDateEditor({ initialDate, initialConfirmed, initialSource }: Props) {
  const router = useRouter();
  const [date, setDate] = useState(initialDate);
  const [confirmed, setConfirmed] = useState(initialConfirmed);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState('');

  const isCustom = !EID_DATE_OPTIONS.some((o) => o.value === date);

  async function onSave() {
    setSaving(true);
    setNote('');
    try {
      const res = await fetch('/api/config/eid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, confirmed }),
      });
      const data = await res.json();
      if (data.ok) {
        setNote('Saved. Users will see the new date within 60 seconds.');
        router.refresh();
      } else if (res.status === 401) {
        setNote('Session expired. Sign in again.');
      } else {
        setNote('Could not save. Try again.');
      }
    } catch {
      setNote('Could not reach the server.');
    } finally {
      setSaving(false);
      setTimeout(() => setNote(''), 5000);
    }
  }

  return (
    <div className="rounded-block border border-line bg-surface p-5">
      <h2 className="text-[1.15rem] font-bold">Eid date</h2>
      <p className="mt-1 text-[0.88rem] text-muted">
        Currently showing{' '}
        <strong>
          {date}
        </strong>{' '}
        ({initialSource === 'kv' ? 'from KV' : 'fallback default'}).
        {initialConfirmed ? ' Marked as confirmed.' : ' Tentative.'}
      </p>

      <div className="mt-4 flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[0.88rem] font-semibold">Date</span>
          <div className="flex gap-2">
            <select
              value={isCustom ? 'custom' : date}
              onChange={(e) => {
                if (e.target.value === 'custom') return;
                setDate(e.target.value);
              }}
              className="h-11 flex-1 rounded-field border border-line bg-bg px-3"
            >
              {EID_DATE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
              <option value="custom">Another date</option>
            </select>
            {isCustom && (
              <input
                type="date"
                value={date}
                onChange={(e) => {
                  if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) {
                    setDate(e.target.value);
                  }
                }}
                className="h-11 flex-1 rounded-field border border-line bg-bg px-3"
              />
            )}
          </div>
        </label>

        <label className="flex items-start gap-2 text-[0.92rem]">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-0.5 h-5 w-5 flex-none accent-accent"
          />
          <span>
            Mark as confirmed (the Sultan&apos;s office has announced it).
            Otherwise it stays &quot;expected&quot;.
          </span>
        </label>

        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="mt-1 inline-flex min-h-11 items-center justify-center self-start rounded-field border border-accent bg-accent px-4 py-2 text-[0.92rem] font-semibold text-accent-ink disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>

        {note && (
          <p role="status" className="text-[0.88rem] text-accent">
            {note}
          </p>
        )}
      </div>
    </div>
  );
}