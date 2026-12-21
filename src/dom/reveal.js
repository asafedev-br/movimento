/** Revela um parágrafo linha a linha, sem perder o texto para leitores de tela. */
import { splitWords, groupLines } from "../core/lines.js";
import { prefersReducedMotion } from "./env.js";

export function revealLines(el, { stagger = 90, duration = 700 } = {}) {
  const text = el.textContent;
  if (prefersReducedMotion() || !el.animate) return { done: Promise.resolve() };

  const visual = document.createElement("span");
  visual.setAttribute("aria-hidden", "true");
  const spans = splitWords(text).map((word) => {
    const span = document.createElement("span");
    span.style.display = "inline-block";
    span.textContent = word;
    visual.append(span, " ");
    return span;
  });
  const reader = document.createElement("span");
  reader.className = "sr-only";
  reader.textContent = text;
  el.replaceChildren(reader, visual);

  const lines = groupLines(spans.map((s) => s.offsetTop));
  const animations = lines.flatMap((indexes, line) =>
    indexes.map((i) =>
      spans[i].animate(
        [
          { translate: "0 0.9em", clipPath: "inset(-20% -5% 100% -5%)" },
          { translate: "0 0", clipPath: "inset(-20% -5% -20% -5%)" },
        ],
        { duration, delay: line * stagger, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
      ),
    ),
  );
  // ao terminar, volta ao texto simples (refaz a quebra sozinho ao redimensionar)
  const done = Promise.all(animations.map((a) => a.finished))
    .catch(() => {})
    .then(() => {
      if (el.contains(visual)) el.textContent = text;
    });
  return { done };
}
