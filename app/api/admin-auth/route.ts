import { NextRequest, NextResponse } from 'next/server';
import {
  attachAdminSessionCookie,
  clearAdminSessionCookie,
  verifyAdminCredentials,
  verifyAdminRequest,
} from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
  return NextResponse.json({ authenticated: true, username: auth.username }, { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'login');

    if (action === 'logout') {
      const res = NextResponse.json({ ok: true, authenticated: false });
      clearAdminSessionCookie(res);
      return res;
    }

    const username = String(body?.username || '').trim();
    const password = String(body?.password || '');

    if (!username || !password) {
      return NextResponse.json(
        { ok: false, error: 'Username and password are required.' },
        { status: 400 }
      );
    }

    if (!verifyAdminCredentials(username, password)) {
      return NextResponse.json(
        { ok: false, error: 'Invalid username or password.' },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ ok: true, authenticated: true, username });
    attachAdminSessionCookie(res, username);
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: 'Authentication request failed.' }, { status: 500 });
  }
}
