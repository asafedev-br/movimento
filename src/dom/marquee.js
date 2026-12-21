/**
 * Letreiro que acelera e inverte com o scroll.
 * Espera <div class="viewport"><div class="track"><span>texto</span></div></div>.
 */
import { wrap, marqueeVelocity, damp } from "../core/marquee.js";
import { createLoop, prefersReducedMotion } from "./env.js";

export function marquee(track, { speed = 60 } = {}) {
  if (prefersReducedMotion()) return () => {};
  const item = track.firstElementChild;
  const clone = item.cloneNode(true);
  clone.setAttribute("aria-hidden", "true");
  track.append(clone);

  let offset = 0, velocity = speed, scroll = 0, lastY = window.scrollY, visible = true;
  const loop = createLoop((dt) => {
    const y = window.scrollY;
    if (dt > 0) scroll = damp(scroll, (y - lastY) / dt, 8, dt);
    lastY = y;
    // parado, mantém o último sentido
    const target = marqueeVelocity(speed, Math.abs(scroll) < 5 ? Math.sign(velocity) : scroll);
    velocity = damp(velocity, target, 6, dt);
    offset = wrap(offset - velocity * dt, item.offsetWidth);
    track.style.translate = `${offset}px 0`;
    return visible;
  });

  const observer = globalThis.IntersectionObserver
    ? new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          lastY = window.scrollY;
          loop.start();
        }
      })
    : null;
  observer?.observe(track.parentElement);
  loop.start();

  return () => {
    loop.stop();
    observer?.disconnect();
    clone.remove();
    track.style.translate = "";
  };
}
