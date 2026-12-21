/**
 * Mola amortecida resolvida de forma analítica: o resultado não depende da
 * taxa de quadros e não explode com dt grande (aba em segundo plano).
 */
export const presets = {
  suave: { stiffness: 120, damping: 20 },
  firme: { stiffness: 300, damping: 30 },
  elastica: { stiffness: 260, damping: 11 },
};

export function springStep({ x, v }, target, dt, { stiffness = 170, damping = 26, mass = 1 } = {}) {
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const d = x - target;
  let nd, nv;
  if (zeta < 1 - 1e-6) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const b = (v + zeta * w0 * d) / wd;
    const e = Math.exp(-zeta * w0 * dt);
    const c = Math.cos(wd * dt), s = Math.sin(wd * dt);
    nd = e * (d * c + b * s);
    nv = e * ((b * wd - zeta * w0 * d) * c - (d * wd + zeta * w0 * b) * s);
  } else if (zeta <= 1 + 1e-6) {
    const b = v + w0 * d;
    const e = Math.exp(-w0 * dt);
    nd = e * (d + b * dt);
    nv = e * (v - w0 * b * dt);
  } else {
    const r = w0 * Math.sqrt(zeta * zeta - 1);
    const r1 = -zeta * w0 + r, r2 = -zeta * w0 - r;
    const a = (v - r2 * d) / (r1 - r2), b = d - a;
    const e1 = Math.exp(r1 * dt), e2 = Math.exp(r2 * dt);
    nd = a * e1 + b * e2;
    nv = a * r1 * e1 + b * r2 * e2;
  }
  return { x: target + nd, v: nv };
}

export function atRest({ x, v }, target, precision = 0.01) {
  return Math.abs(x - target) < precision && Math.abs(v) < precision * 10;
}

/** Amostra a mola saindo de 0 até 1, para desenhar o gráfico. */
export function springCurve(config, { seconds = 1.5, samples = 90 } = {}) {
  let state = { x: 0, v: 0 };
  const out = [0];
  for (let i = 0; i < samples; i++) {
    state = springStep(state, 1, seconds / samples, config);
    out.push(state.x);
  }
  return out;
}
