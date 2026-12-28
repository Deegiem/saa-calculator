// components/admin/FaqEditor.tsx
'use client';

import { useEffect, useState } from 'react';
import type { FAQSection } from '@/lib/kv';

export function FaqEditor() {
  const [sections, setSections] = useState<FAQSection[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    fetch('/api/admin/faq')
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setSections(d.sections);
      })
      .catch(() => setNote('Could not load FAQ.'));
  }, []);

  function updateSection(idx: number, patch: Partial<FAQSection>) {
    if (!sections) return;
    const next = sections.slice();
    next[idx] = { ...next[idx], ...patch };
    setSections(next);
  }

  function updateItem(sIdx: number, iIdx: number, patch: Partial<{ q: string; a: string }>) {
    if (!sections) return;
    const next = sections.slice();
    const items = next[sIdx].items.slice();
    items[iIdx] = { ...items[iIdx], ...patch };
    next[sIdx] = { ...next[sIdx], items };
    setSections(next);
  }

  function addItem(sIdx: number) {
    if (!sections) return;
    const next = sections.slice();
    next[sIdx] = {
      ...next[sIdx],
      items: [...next[sIdx].items, { q: '', a: '' }],
    };
    setSections(next);
  }

  function removeItem(sIdx: number, iIdx: number) {
    if (!sections) return;
    const next = sections.slice();
    next[sIdx] = {
      ...next[sIdx],
      items: next[sIdx].items.filter((_, i) => i !== iIdx),
    };
    setSections(next);
  }

  function addSection() {
    if (!sections) return;
    setSections([
      ...sections,
      { id: `section-${Date.now()}`, title: 'New section', items: [] },
    ]);
  }

  function removeSection(idx: number) {
    if (!sections) return;
    setSections(sections.filter((_, i) => i !== idx));
  }

  async function onSave() {
    if (!sections) return;
    setSaving(true);
    setNote('');
    try {
      const res = await fetch('/api/admin/faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sections }),
      });
      const data = await res.json();
      if (data.ok) {
        setNote('FAQ saved.');
      } else {
        setNote('Save failed.');
      }
    } catch {
      setNote('Could not reach the server.');
    } finally {
      setSaving(false);
      setTimeout(() => setNote(''), 4000);
    }
  }

  if (sections === null) {
    return (
      <div className="rounded-block border border-line bg-surface p-5">
        <p className="text-[0.9rem] text-muted">Loading…</p>
      </div>
    );
  }

  return (
    <div className="rounded-block border border-line bg-surface p-5">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-[1.15rem] font-bold">FAQ content</h2>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="inline-flex min-h-10 items-center justify-center rounded-field border border-accent bg-accent px-3 py-1.5 text-[0.88rem] font-semibold text-accent-ink disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save FAQ'}
        </button>
      </div>

      <div className="flex flex-col gap-5">
        {sections.map((s, sIdx) => (
          <div key={s.id} className="rounded-field border border-line p-4">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div className="flex-1">
                <label className="mb-1 block text-[0.82rem] font-medium text-muted">
                  Section title
                </label>
                <input
                  value={s.title}
                  onChange={(e) => updateSection(sIdx, { title: e.target.value })}
                  className="h-10 w-full rounded-field border border-line bg-bg px-3 text-[0.95rem] font-semibold"
                />
              </div>
              <button
                type="button"
                onClick={() => removeSection(sIdx)}
                className="mt-6 rounded-field border border-line px-2 py-1 text-[0.82rem] text-muted hover:text-mark"
                aria-label={`Remove section ${s.title}`}
              >
                Remove
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {s.items.map((item, iIdx) => (
                <div key={iIdx} className="rounded-field border border-line bg-bg p-3">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <label className="mb-1 block text-[0.78rem] font-medium text-muted">
                      Question
                    </label>
                    <button
                      type="button"
                      onClick={() => removeItem(sIdx, iIdx)}
                      className="text-[0.78rem] text-muted hover:text-mark"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    value={item.q}
                    onChange={(e) => updateItem(sIdx, iIdx, { q: e.target.value })}
                    className="mb-2 h-9 w-full rounded-field border border-line bg-surface px-2 text-[0.92rem]"
                  />
                  <label className="mb-1 block text-[0.78rem] font-medium text-muted">
                    Answer
                  </label>
                  <textarea
                    value={item.a}
                    onChange={(e) => updateItem(sIdx, iIdx, { a: e.target.value })}
                    rows={3}
                    className="w-full rounded-field border border-line bg-surface px-2 py-1.5 text-[0.88rem] leading-[1.5]"
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() => addItem(sIdx)}
                className="self-start rounded-field border border-line px-3 py-1 text-[0.82rem] text-muted hover:text-accent"
              >
                + Add question
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={addSection}
          className="self-start rounded-field border border-line px-3 py-1.5 text-[0.85rem] text-muted hover:text-accent"
        >
          + Add section
        </button>
      </div>

      {note && (
        <p role="status" className="mt-3 text-[0.88rem] text-accent">
          {note}
        </p>
      )}
    </div>
  );
}