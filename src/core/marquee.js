/** Matemática do letreiro: posição cíclica e velocidade influenciada pelo scroll. */

/** Mantém o deslocamento em (-width, 0], para o laço não ter emenda. */
export function wrap(offset, width) {
  if (width <= 0) return 0;
  const m = offset % width;
  return m > 0 ? m - width : m;
}

/** Velocidade em px/s: base mais um reforço proporcional ao scroll, com teto. */
export function marqueeVelocity(base, scrollVelocity, { influence = 0.4, max = 1200 } = {}) {
  const direction = scrollVelocity < 0 ? -1 : 1;
  return direction * Math.min(Math.abs(base) + Math.abs(scrollVelocity) * influence, max);
}

/** Aproximação exponencial independente da taxa de quadros. */
export function damp(current, target, rate, dt) {
  return target + (current - target) * Math.exp(-rate * dt);
}
