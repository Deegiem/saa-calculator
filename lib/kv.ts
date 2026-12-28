// lib/kv.ts
// Vercel KV client wrapper. All server code goes through this — never import
// @upstash/redis directly elsewhere, so we can swap backends if needed.

import { Redis } from '@upstash/redis';

// Singleton. Upstash clients are cheap to construct but reusing one means
// the connection pool is shared across all handlers in the same runtime.
let redis: Redis | null = null;

export function getKv(): Redis {
  if (!redis) {
    redis = Redis.fromEnv();
  }
  return redis;
}

// ---------- Eid date config ----------

export interface EidConfig {
  date: string;      // ISO YYYY-MM-DD
  confirmed: boolean;
}

export async function getEidConfig(): Promise<EidConfig | null> {
  const kv = getKv();
  const [date, confirmed] = await Promise.all([
    kv.get<string>('config:eid_date'),
    kv.get<string>('config:eid_confirmed'),
  ]);
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return { date, confirmed: confirmed === 'true' };
}

export async function setEidConfig(cfg: EidConfig): Promise<void> {
  const kv = getKv();
  await Promise.all([
    kv.set('config:eid_date', cfg.date),
    kv.set('config:eid_confirmed', cfg.confirmed ? 'true' : 'false'),
  ]);
}

// ---------- Stats ----------

export type TrackEvent = 'visitor' | 'calculation' | 'download';

export interface TrackMeta {
  school?: string;
  people?: number;
  payAs?: 'food' | 'cash';
}

// Dedup window: 24 hours. A visitor on the same device counts once per day.
// Same for calculations and downloads.
const DEDUP_TTL_SECONDS = 60 * 60 * 24;

function todayKey(): string {
  // YYYY-MM-DD in UTC. Good enough for stats; we don't need local-midnight
  // precision here — approximate daily windows are fine for analytics.
  return new Date().toISOString().slice(0, 10);
}

export async function recordEvent(
  event: TrackEvent,
  deviceId: string,
  meta?: TrackMeta,
): Promise<{ recorded: boolean }> {
  const kv = getKv();
  const day = todayKey();

  if (event === 'visitor') {
    // Unique visitors: SADD returns 1 if new, 0 if already in the set.
    const added = await kv.sadd('stats:visitors', deviceId);
    if (added === 0) return { recorded: false };
    await Promise.all([
      kv.incr('stats:visitor_count'),
      kv.hincrby(`stats:daily:${day}`, 'visitors', 1),
    ]);
    return { recorded: true };
  }

  // calculation / download — dedup per device per day
  const dedupKey = `stats:dedup:${event}:${deviceId}:${day}`;
  const set = await kv.set(dedupKey, '1', { nx: true, ex: DEDUP_TTL_SECONDS });
  if (set !== 'OK') return { recorded: false };

  const counterKey = event === 'calculation' ? 'stats:calculation_count' : 'stats:download_count';
  const dailyField = event === 'calculation' ? 'calcs' : 'downloads';

  await Promise.all([
    kv.incr(counterKey),
    kv.hincrby(`stats:daily:${day}`, dailyField, 1),
    ...(event === 'calculation' && meta?.school
      ? [kv.hincrby('stats:schools', meta.school, 1)]
      : []),
  ]);

  return { recorded: true };
}

// ---------- Read stats (admin dashboard) ----------

export interface StatsSnapshot {
  visitors: number;
  calculations: number;
  downloads: number;
  schools: Record<string, number>;
  daily: Record<string, { visitors: number; calcs: number; downloads: number }>;
}

export async function getStatsSnapshot(): Promise<StatsSnapshot> {
  const kv = getKv();
  const [visitors, calculations, downloads, schoolsRaw, dailyKeys] = await Promise.all([
    kv.get<number>('stats:visitor_count'),
    kv.get<number>('stats:calculation_count'),
    kv.get<number>('stats:download_count'),
    kv.hgetall<Record<string, string>>('stats:schools'),
    kv.keys('stats:daily:*'),
  ]);

  const schools: Record<string, number> = {};
  if (schoolsRaw) {
    for (const [k, v] of Object.entries(schoolsRaw)) {
      schools[k] = Number(v) || 0;
    }
  }

  const daily: StatsSnapshot['daily'] = {};
  if (dailyKeys.length > 0) {
    const values = await Promise.all(
      dailyKeys.map((k) => kv.hgetall<Record<string, string>>(k)),
    );
    dailyKeys.forEach((key, i) => {
      const date = key.replace('stats:daily:', '');
      const v = values[i] ?? {};
      daily[date] = {
        visitors: Number(v.visitors) || 0,
        calcs: Number(v.calcs) || 0,
        downloads: Number(v.downloads) || 0,
      };
    });
  }

  return {
    visitors: Number(visitors) || 0,
    calculations: Number(calculations) || 0,
    downloads: Number(downloads) || 0,
    schools,
    daily,
  };
}



// ---------- FAQ content ----------

export interface FAQItem {
  q: string;
  a: string;
}

export interface FAQSection {
  id: string;
  title: string;
  items: FAQItem[];
}

export async function getFaqSections(): Promise<FAQSection[] | null> {
  const kv = getKv();
  try {
    const raw = await kv.get<FAQSection[]>('config:faq');
    if (!Array.isArray(raw)) return null;
    return raw;
  } catch {
    return null;
  }
}

export async function setFaqSections(sections: FAQSection[]): Promise<void> {
  const kv = getKv();
  await kv.set('config:faq', sections);
}