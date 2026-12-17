import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { adminConfig } from './config';
import { readSessionToken, SESSION_COOKIE } from './session';

/** The signed-in admin's email, or null. Every admin page and action checks this itself. */
export async function currentAdmin(): Promise<string | null> {
  const config = adminConfig();
  if (!config.configured) return null;
  const jar = await cookies();
  return readSessionToken(jar.get(SESSION_COOKIE)?.value, config.secret, config.email);
}

/** For admin pages and actions: sends anyone without a valid session to the login. */
export async function requireAdmin(): Promise<string> {
  const email = await currentAdmin();
  if (!email) redirect('/supervise');
  return email;
}
