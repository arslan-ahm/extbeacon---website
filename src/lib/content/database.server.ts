import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/** Thrown by every write, and by reads that need the database, while it is not connected. */
export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      'The database is not connected yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to the server environment.'
    );
    this.name = 'DatabaseNotConfiguredError';
  }
}

export interface DatabaseConfig {
  url: string;
  serviceRoleKey: string;
}

/** The Supabase connection from the server environment, or null until it is set. */
export function databaseConfig(
  env: NodeJS.ProcessEnv = process.env
): DatabaseConfig | null {
  const url = env.SUPABASE_URL?.trim();
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return url && serviceRoleKey ? { url, serviceRoleKey } : null;
}

export function isDatabaseConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return databaseConfig(env) !== null;
}

let client: SupabaseClient | undefined;

/**
 * The server-side Supabase client. It uses the service-role key, which bypasses row
 * level security, so it must never reach the browser: this module is server-only.
 */
export function database(): SupabaseClient {
  const config = databaseConfig();
  if (!config) throw new DatabaseNotConfiguredError();
  client ??= createClient(config.url, config.serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
