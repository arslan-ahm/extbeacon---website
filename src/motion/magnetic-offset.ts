/**
 * How far a magnetic element leans towards the pointer. The pull grows with
 * distance from the element's centre, scaled by `strength`, and never exceeds
 * `max` px in any direction, so a fast pointer can't fling a button off its slot.
 */
export function magneticOffset(
  pointerX: number,
  pointerY: number,
  rect: { left: number; top: number; width: number; height: number },
  strength = 0.35,
  max = 14
): { x: number; y: number } {
  const dx = (pointerX - (rect.left + rect.width / 2)) * strength;
  const dy = (pointerY - (rect.top + rect.height / 2)) * strength;
  const length = Math.hypot(dx, dy);
  if (length <= max || length === 0) return { x: dx, y: dy };
  return { x: (dx / length) * max, y: (dy / length) * max };
}
