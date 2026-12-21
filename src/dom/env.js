/** Utilidades de navegador compartilhadas pelos padrões. */
export function prefersReducedMotion(win = globalThis) {
  return Boolean(win.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

/** Laço de animação: tick(dt em segundos) devolve false para parar. */
export function createLoop(tick) {
  let id = 0, last = 0;
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.064);
    last = now;
    id = tick(Math.max(dt, 0)) === false ? 0 : requestAnimationFrame(frame);
  };
  return {
    start() {
      if (id) return;
      last = performance.now();
      id = requestAnimationFrame(frame);
    },
    stop() {
      cancelAnimationFrame(id);
      id = 0;
    },
  };
}
