/**
 * Format a time in ms into a hours:minutes:seconds:centiseconds string
 */
export function formatTimecode(time: number): string {
  // Integer centiseconds avoid floating-point drift (e.g. 3.45s reading as 3.44s)
  const total = Math.max(0, Math.round(time / 10));
  const c = total % 100;
  const s = Math.floor(total / 100) % 60;
  const m = Math.floor(total / 6000) % 60;
  const h = Math.floor(total / 360000);

  return `${zeroPrefix(h)}:${zeroPrefix(m)}:${zeroPrefix(s)}:${zeroPrefix(c)}`;
}

/**
 * Prefix a number with zero as a string if less than 10
 */
export function zeroPrefix(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

/** Estimated reading time in ms at 225 words per minute */
export function readingTime(text: string): number {
  const wpm = 225;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const time = words / wpm;
  return time * 1000 * 60;
}
