/** A Postgres uuid, as the database issues them. Anything else is not a record. */
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Today as YYYY-MM-DD, for date fields that start on today. */
export function todayIso(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}
