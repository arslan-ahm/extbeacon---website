/**
 * Clamp a number between two bounds (in either order). With a single bound, it acts as a maximum.
 */
export function clamp(number: number, boundOne: number, boundTwo?: number): number {
  if (boundTwo === undefined) {
    return Math.max(number, boundOne) === boundOne ? number : boundOne;
  }
  if (Math.min(number, boundOne) === number) return boundOne;
  if (Math.max(number, boundTwo) === number) return boundTwo;
  return number;
}
