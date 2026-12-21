/** Anima qualquer mudança de layout: chame com a função que altera o DOM. */
import { invert } from "../core/flip.js";
import { prefersReducedMotion } from "./env.js";

export function flip(container, mutate, { duration = 550 } = {}) {
  const items = [...container.children];
  const first = new Map(items.map((el) => [el, el.getBoundingClientRect()]));
  mutate();
  if (prefersReducedMotion()) return;
  for (const el of container.children) {
    const before = first.get(el);
    if (!before || !el.animate) continue;
    el.getAnimations?.().forEach((a) => a.cancel());
    const { dx, dy, sx, sy } = invert(before, el.getBoundingClientRect());
    if (!dx && !dy && sx === 1 && sy === 1) continue;
    el.animate(
      [{ transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transformOrigin: "0 0", transform: "none" }],
      { duration, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }
}
