// app/api/admin/stats/route.ts
// GET aggregated stats. Admin only.

import { NextResponse } from 'next/server';
import { getStatsSnapshot } from '@/lib/kv';
import { isAdmin } from '@/lib/admin-auth';

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }
  try {
    const stats = await getStatsSnapshot();
    return NextResponse.json({ ok: true, stats });
  } catch {
    return NextResponse.json({ ok: false, error: 'kv unreachable' }, { status: 500 });
  }
}