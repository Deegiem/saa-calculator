// lib/admin-auth.ts
// Single admin session: HMAC-signed payload in an httpOnly cookie.
// No user accounts. No NextAuth. One password.

import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const ADMIN_COOKIE_NAME = 'saa-admin';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function secret(): string {
  const s = process.env.ADMIN_SECRET;
  if (!s) throw new Error('ADMIN_SECRET is not set');
  return s;
}

// Sign a fresh session token: `<timestamp>.<hmac>`
export function signSession(): string {
  const payload = String(Date.now());
  const sig = createHmac('sha256', secret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

// Verify a token from the cookie. Returns true only if the signature matches
// and the token is within the TTL window.
export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expected = createHmac('sha256', secret()).update(payload).digest('hex');
  let sigOk = false;
  try {
    sigOk = timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    // Different lengths — Buffer.from on a shorter sig makes timingSafeEqual throw
    sigOk = false;
  }
  if (!sigOk) return false;

  const issuedAt = Number(payload);
  if (!Number.isFinite(issuedAt)) return false;
  return Date.now() - issuedAt < SESSION_TTL_MS;
}

// Read the cookie and verify. Safe to call from Server Components and Route Handlers.
export async function isAdmin(): Promise<boolean> {
  try {
    const store = await cookies();
    return verifySessionToken(store.get(ADMIN_COOKIE_NAME)?.value);
  } catch {
    return false;
  }
}

// For routes that construct the cookie response themselves.
export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  };
}