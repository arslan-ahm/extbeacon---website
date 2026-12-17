import { createHmac, timingSafeEqual } from 'node:crypto';

/** The httpOnly cookie that carries the signed admin session. */
export const SESSION_COOKIE = 'supervise_session';

/** Sessions end after 8 hours, even if the browser stays open. */
export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

interface SessionPayload {
  sub: string;
  exp: number;
}

const base64url = (value: string) => Buffer.from(value, 'utf8').toString('base64url');

function sign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

/** Constant-time string comparison, so timing does not reveal the password. */
export function safeEqual(a: string, b: string): boolean {
  const left = createHmac('sha256', 'compare').update(a).digest();
  const right = createHmac('sha256', 'compare').update(b).digest();
  return timingSafeEqual(left, right);
}

/** A signed token: base64url(payload) "." HMAC-SHA256(payload). */
export function createSessionToken(
  email: string,
  secret: string,
  now = Date.now()
): string {
  const payload: SessionPayload = {
    sub: email,
    exp: now + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encoded = base64url(JSON.stringify(payload));
  return `${encoded}.${sign(encoded, secret)}`;
}

/**
 * The signed-in email, or null when the token is missing, tampered with, expired,
 * or was issued to a different email than the one configured now.
 */
export function readSessionToken(
  token: string | undefined,
  secret: string,
  expectedEmail: string,
  now = Date.now()
): string | null {
  if (!token) return null;
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return null;

  const encoded = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!safeEqual(signature, sign(encoded, secret))) return null;

  let payload: unknown;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!isSessionPayload(payload)) return null;
  if (payload.exp <= now) return null;
  if (!safeEqual(payload.sub, expectedEmail)) return null;
  return payload.sub;
}

function isSessionPayload(value: unknown): value is SessionPayload {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as SessionPayload).sub === 'string' &&
    typeof (value as SessionPayload).exp === 'number'
  );
}
