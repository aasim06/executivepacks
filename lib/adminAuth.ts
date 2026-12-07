import crypto from 'crypto';
import type { NextRequest, NextResponse } from 'next/server';

export const ADMIN_COOKIE_NAME = 'ep_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

interface AdminSessionPayload {
  u: string;
  exp: number;
}

function getConfiguredCredentials(): { username: string; password: string } {
  const username = (process.env.ADMIN_USERNAME || 'admin').trim();
  const password = process.env.ADMIN_PASSWORD || 'Executive@1984';
  return { username, password };
}

function getSigningSecret(): string {
  if (process.env.ADMIN_AUTH_SECRET && process.env.ADMIN_AUTH_SECRET.trim()) {
    return process.env.ADMIN_AUTH_SECRET.trim();
  }
  const { username, password } = getConfiguredCredentials();
  return crypto
    .createHash('sha256')
    .update(`ep-erp-session-secret:${username}:${password}`)
    .digest('hex');
}

function timingSafeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const expected = getConfiguredCredentials();
  const userMatch = timingSafeEqualString(username.trim().toLowerCase(), expected.username.toLowerCase());
  const passMatch = timingSafeEqualString(password, expected.password);
  return userMatch && passMatch;
}

export function createSessionToken(username: string): string {
  const payloadObj: AdminSessionPayload = {
    u: username,
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  };
  const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token?: string | null): AdminSessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  if (!timingSafeEqualString(sig, expectedSig)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as AdminSessionPayload;
    if (!decoded || typeof decoded.u !== 'string' || typeof decoded.exp !== 'number') {
      return null;
    }
    if (Date.now() > decoded.exp) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function verifyAdminRequest(req: NextRequest): { ok: true; username: string } | { ok: false } {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (!session) return { ok: false };
  return { ok: true, username: session.u };
}

export function attachAdminSessionCookie(res: NextResponse, username: string): void {
  const token = createSessionToken(username);
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminSessionCookie(res: NextResponse): void {
  res.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}
