/** Deslocamento de um elemento "magnético" em direção ao ponteiro. */
export function magneticOffset(pointer, rect, { radius = 80, strength = 0.35 } = {}) {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = pointer.x - cx;
  const dy = pointer.y - cy;
  // distância até a borda do retângulo, não até o centro
  const edge = Math.hypot(Math.max(Math.abs(dx) - rect.width / 2, 0), Math.max(Math.abs(dy) - rect.height / 2, 0));
  if (edge >= radius) return { x: 0, y: 0 };
  const falloff = 1 - edge / radius;
  return { x: dx * strength * falloff, y: dy * strength * falloff };
}
