// app/api/admin/login/route.ts
// POST { password } → verify → set HMAC cookie.
// Rate-limited by password strength, not by attempts (this is a single-admin app).

import { NextResponse } from 'next/server';
import {
  signSession,
  sessionCookieOptions,
  ADMIN_COOKIE_NAME,
} from '@/lib/admin-auth';

export async function POST(request: Request) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return NextResponse.json(
      { ok: false, error: 'admin not configured' },
      { status: 500 },
    );
  }

  let body: { password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad request' }, { status: 400 });
  }

  const password = body.password ?? '';
  if (password !== expected) {
    return NextResponse.json({ ok: false, error: 'invalid password' }, { status: 401 });
  }

  const token = signSession();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, token, sessionCookieOptions());
  return response;
}