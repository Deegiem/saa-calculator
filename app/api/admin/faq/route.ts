// app/api/admin/faq/route.ts
// GET  — return current FAQ (KV or default)
// POST — save FAQ to KV (admin only)

import { NextResponse } from 'next/server';
import { getFaqSections, setFaqSections, type FAQSection } from '@/lib/kv';
import { DEFAULT_FAQ } from '@/lib/faq-defaults';
import { isAdmin } from '@/lib/admin-auth';

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }
  const fromKv = await getFaqSections();
  return NextResponse.json({
    ok: true,
    sections: fromKv ?? DEFAULT_FAQ,
    source: fromKv ? 'kv' : 'default',
  });
}

function isValidSections(raw: unknown): raw is FAQSection[] {
  if (!Array.isArray(raw)) return false;
  for (const s of raw) {
    if (!s || typeof s !== 'object') return false;
    const o = s as Record<string, unknown>;
    if (typeof o.id !== 'string' || typeof o.title !== 'string') return false;
    if (!Array.isArray(o.items)) return false;
    for (const it of o.items) {
      if (!it || typeof it !== 'object') return false;
      const i = it as Record<string, unknown>;
      if (typeof i.q !== 'string' || typeof i.a !== 'string') return false;
    }
  }
  return true;
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json();
    if (!isValidSections(body?.sections)) {
      return NextResponse.json({ ok: false, error: 'invalid sections' }, { status: 400 });
    }
    await setFaqSections(body.sections);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'bad request' }, { status: 400 });
  }
}