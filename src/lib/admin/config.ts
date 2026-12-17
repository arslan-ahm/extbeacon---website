/**
 * Admin login settings, read from the server environment.
 *
 * Development (NODE_ENV is not "production") falls back to the built-in login so the
 * panel works on a laptop without setup. In production, ADMIN_EMAIL, ADMIN_PASSWORD and
 * ADMIN_SESSION_SECRET must be set, or the login is switched off.
 */

export const DEV_ADMIN_EMAIL = 'sohaib@admin.com';
export const DEV_ADMIN_PASSWORD = 'sohaib@admin.com';
const DEV_SESSION_SECRET = 'development-only-session-secret-change-me';

export interface AdminConfig {
  /** Both an email and a password are known, and the session can be signed. */
  configured: boolean;
  email: string;
  password: string;
  secret: string;
  /** Where the credentials came from, for the dashboard and the login notice. */
  source: 'environment' | 'development-default' | 'missing';
}

export function adminConfig(env: NodeJS.ProcessEnv = process.env): AdminConfig {
  const production = env.NODE_ENV === 'production';
  const email = env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = env.ADMIN_PASSWORD;
  const secret = env.ADMIN_SESSION_SECRET;

  if (email && password && secret) {
    return { configured: true, email, password, secret, source: 'environment' };
  }
  if (!production) {
    return {
      configured: true,
      email: email || DEV_ADMIN_EMAIL,
      password: password || DEV_ADMIN_PASSWORD,
      secret: secret || DEV_SESSION_SECRET,
      source: 'development-default',
    };
  }
  return { configured: false, email: '', password: '', secret: '', source: 'missing' };
}
