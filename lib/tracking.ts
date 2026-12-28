// lib/tracking.ts
// Client-side tracking helper. Fires events to /api/track, never throws.

export type TrackEvent = 'visitor' | 'calculation' | 'download';

export interface TrackMeta {
  school?: string;
  people?: number;
  payAs?: 'food' | 'cash';
}

const DEVICE_KEY = 'saa-device-id';

function getDeviceId(): string {
  if (typeof window === 'undefined') return '';
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    // localStorage can throw (Safari private mode, quota, disabled)
    // Return empty so the track call is a no-op but doesn't crash.
    return '';
  }
}

export async function track(event: TrackEvent, meta?: TrackMeta): Promise<void> {
  if (typeof window === 'undefined') return;
  const deviceId = getDeviceId();
  if (!deviceId) return;
  try {
    await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, deviceId, meta }),
      // keepalive: lets the request complete even if the user navigates away.
      keepalive: true,
    });
  } catch {
    // Silent failure. Telemetry never breaks UX.
  }
}