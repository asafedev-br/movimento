/** View Transitions com queda limpa: sem suporte, só aplica a mudança. */
import { prefersReducedMotion } from "./env.js";

export function transition(update, doc = document) {
  if (!doc.startViewTransition || prefersReducedMotion()) {
    update();
    return null;
  }
  return doc.startViewTransition(update);
}
