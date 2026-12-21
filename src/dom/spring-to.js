/** Persegue um alvo {x, y} com mola e chama render a cada quadro. */
import { springStep, atRest } from "../core/spring.js";
import { createLoop, prefersReducedMotion } from "./env.js";

export function springTo(render, config) {
  let sx = { x: 0, v: 0 }, sy = { x: 0, v: 0 };
  let target = { x: 0, y: 0 };
  const loop = createLoop((dt) => {
    sx = springStep(sx, target.x, dt, config);
    sy = springStep(sy, target.y, dt, config);
    const done = atRest(sx, target.x) && atRest(sy, target.y);
    if (done) {
      sx = { x: target.x, v: 0 };
      sy = { x: target.y, v: 0 };
    }
    render(sx.x, sy.x, sx.v, sy.v);
    return !done;
  });
  return {
    set(x, y) {
      target = { x, y };
      if (prefersReducedMotion()) {
        sx = { x, v: 0 };
        sy = { x: y, v: 0 };
        render(x, y, 0, 0);
      } else loop.start();
    },
    /** Define a posição atual sem animar (usado ao arrastar). */
    jump(x, y) {
      loop.stop();
      sx = { x, v: 0 };
      sy = { x: y, v: 0 };
      target = { x, y };
      render(x, y, 0, 0);
    },
    stop: loop.stop,
  };
}
