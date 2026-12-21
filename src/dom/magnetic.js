/** Botão magnético. Só reage a mouse ou caneta: no toque não há "aproximação". */
import { magneticOffset } from "../core/magnetic.js";
import { presets } from "../core/spring.js";
import { springTo } from "./spring-to.js";
import { prefersReducedMotion } from "./env.js";

export function magnetic(el, options = {}) {
  if (prefersReducedMotion()) return () => {};
  let current = { x: 0, y: 0 };
  const spring = springTo((x, y) => {
    current = { x, y };
    el.style.translate = `${x}px ${y}px`;
  }, presets.elastica);

  const move = (event) => {
    if (event.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    // mede a posição de repouso, descontando o deslocamento aplicado
    const rect = { left: r.left - current.x, top: r.top - current.y, width: r.width, height: r.height };
    const o = magneticOffset({ x: event.clientX, y: event.clientY }, rect, options);
    spring.set(o.x, o.y);
  };
  window.addEventListener("pointermove", move, { passive: true });
  return () => {
    window.removeEventListener("pointermove", move);
    spring.stop();
    el.style.translate = "";
  };
}
