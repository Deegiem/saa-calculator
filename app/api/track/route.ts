// app/api/track/route.ts
// POST /api/track — ingest analytics events.
// Public: no auth. Dedup handled in lib/kv.

import { NextResponse } from 'next/server';
import { recordEvent, type TrackEvent } from '@/lib/kv';

const VALID_EVENTS: TrackEvent[] = ['visitor', 'calculation', 'download'];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { event, deviceId, meta } = body as {
      event?: string;
      deviceId?: string;
      meta?: { school?: string; people?: number; payAs?: 'food' | 'cash' };
    };

    if (!event || !VALID_EVENTS.includes(event as TrackEvent)) {
      return NextResponse.json({ ok: false, error: 'invalid event' }, { status: 400 });
    }
    if (!deviceId || typeof deviceId !== 'string' || deviceId.length > 64) {
      return NextResponse.json({ ok: false, error: 'invalid deviceId' }, { status: 400 });
    }

    const result = await recordEvent(event as TrackEvent, deviceId, meta);
    return NextResponse.json({ ok: true, recorded: result.recorded });
  } catch {
    // Never fail the user's UI over tracking. Return 200 with ok:false so
    // the client-side fetch() doesn't log a network error.
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}