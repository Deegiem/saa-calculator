// app/api/config/eid/route.ts
// GET  /api/config/eid — public, returns the current Eid config.
// POST /api/config/eid — admin-only, updates the Eid config.

import { NextResponse } from 'next/server';
import { getEidConfig, setEidConfig } from '@/lib/kv';
import { FALLBACK_EID_DATE } from '@/lib/fiqh/constants';
import { isAdmin } from '@/lib/admin-auth';

export async function GET() {
  try {
    const cfg = await getEidConfig();
    if (!cfg) {
      return NextResponse.json({
        ok: true,
        date: FALLBACK_EID_DATE,
        confirmed: false,
        source: 'fallback',
      });
    }
    return NextResponse.json({
      ok: true,
      date: cfg.date,
      confirmed: cfg.confirmed,
      source: 'kv',
    });
  } catch {
    return NextResponse.json({
      ok: true,
      date: FALLBACK_EID_DATE,
      confirmed: false,
      source: 'fallback',
    });
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { date, confirmed } = body as { date?: string; confirmed?: boolean };
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ ok: false, error: 'invalid date' }, { status: 400 });
    }
    await setEidConfig({ date, confirmed: !!confirmed });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'bad request' }, { status: 400 });
  }
}