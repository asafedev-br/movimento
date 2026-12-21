// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { prefersReducedMotion, createLoop } from "../src/dom/env.js";
import { springTo } from "../src/dom/spring-to.js";
import { magnetic } from "../src/dom/magnetic.js";
import { marquee } from "../src/dom/marquee.js";
import { revealLines } from "../src/dom/reveal.js";
import { flip } from "../src/dom/flip.js";
import { transition } from "../src/dom/transition.js";

const reduce = (matches) => vi.stubGlobal("matchMedia", () => ({ matches }));
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  reduce(false);
  document.body.innerHTML = "";
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete Element.prototype.animate;
});

describe("env", () => {
  it("lê a preferência e tolera navegador sem matchMedia", () => {
    reduce(true);
    expect(prefersReducedMotion()).toBe(true);
    expect(prefersReducedMotion({})).toBe(false);
  });
  it("o laço não duplica e para quando o tick pede", () => {
    let n = 0;
    const loop = createLoop(() => ++n < 3);
    loop.start();
    loop.start();
    vi.advanceTimersByTime(500);
    expect(n).toBe(3);
  });
});

describe("springTo", () => {
  it("chega ao alvo exato", () => {
    const render = vi.fn();
    springTo(render).set(10, -4);
    vi.advanceTimersByTime(4000);
    expect(render.mock.lastCall.slice(0, 2)).toEqual([10, -4]);
  });
  it("salta sem animar, e com movimento reduzido também", () => {
    const render = vi.fn();
    const s = springTo(render);
    s.jump(3, 4);
    expect(render).toHaveBeenLastCalledWith(3, 4, 0, 0);
    reduce(true);
    s.set(7, 8);
    expect(render).toHaveBeenLastCalledWith(7, 8, 0, 0);
    s.stop();
  });
});

describe("magnetic", () => {
  const point = (type, x, y) => {
    const e = new Event("pointermove");
    Object.assign(e, { pointerType: type, clientX: x, clientY: y });
    window.dispatchEvent(e);
  };
  it("desloca com mouse, ignora toque e limpa ao destruir", () => {
    const el = document.createElement("button");
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 40 });
    const destroy = magnetic(el);
    point("touch", 90, 20);
    vi.advanceTimersByTime(100);
    expect(el.style.translate).toBe("");
    point("mouse", 90, 20);
    vi.advanceTimersByTime(100);
    expect(parseFloat(el.style.translate)).toBeGreaterThan(0);
    destroy();
    expect(el.style.translate).toBe("");
  });
  it("não faz nada com movimento reduzido", () => {
    reduce(true);
    expect(magnetic(document.createElement("a"))()).toBeUndefined();
  });
});

describe("marquee", () => {
  const setup = () => {
    document.body.innerHTML = "<div><div id=t><span>oi</span></div></div>";
    const track = document.getElementById("t");
    Object.defineProperty(track.firstElementChild, "offsetWidth", { value: 200 });
    return track;
  };
  it("clona escondido de leitores, anda e desfaz", () => {
    let see;
    vi.stubGlobal("IntersectionObserver", class {
      constructor(cb) { see = cb; }
      observe() {}
      disconnect() {}
    });
    const track = setup();
    const destroy = marquee(track);
    expect(track.children[1].getAttribute("aria-hidden")).toBe("true");
    vi.advanceTimersByTime(500);
    const before = track.style.translate;
    expect(parseFloat(before)).toBeLessThan(0);
    see([{ isIntersecting: false }]);
    vi.advanceTimersByTime(100);
    const paused = track.style.translate;
    vi.advanceTimersByTime(500);
    expect(track.style.translate).toBe(paused);
    see([{ isIntersecting: true }]);
    vi.advanceTimersByTime(100);
    expect(track.style.translate).not.toBe(paused);
    destroy();
    expect(track.children).toHaveLength(1);
  });
  it("fica parado com movimento reduzido", () => {
    reduce(true);
    const track = setup();
    marquee(track)();
    expect(track.children).toHaveLength(1);
  });
});

describe("revealLines", () => {
  it("anima e devolve o texto simples", async () => {
    const animate = vi.fn(() => ({ finished: Promise.resolve() }));
    Element.prototype.animate = animate;
    const p = document.createElement("p");
    p.textContent = "um dois três";
    const { done } = revealLines(p);
    expect(p.querySelector(".sr-only").textContent).toBe("um dois três");
    expect(animate).toHaveBeenCalledTimes(3);
    await done;
    expect(p.innerHTML).toBe("um dois três");
  });
  it("não mexe sem suporte", async () => {
    const p = document.createElement("p");
    p.textContent = "a b";
    await revealLines(p).done;
    expect(p.childElementCount).toBe(0);
  });
});

describe("flip e transition", () => {
  const list = () => {
    document.body.innerHTML = "<ul><li>a</li><li>b</li></ul>";
    const ul = document.querySelector("ul");
    for (const li of ul.children) {
      li.getBoundingClientRect = () => ({ left: 0, top: [...ul.children].indexOf(li) * 10, width: 5, height: 5 });
      li.animate = vi.fn();
    }
    return ul;
  };
  it("anima só quem mudou de lugar", () => {
    const ul = list();
    const [a, b] = ul.children;
    flip(ul, () => {});
    expect(a.animate).not.toHaveBeenCalled();
    flip(ul, () => ul.append(a));
    expect(a.animate).toHaveBeenCalledOnce();
    expect(b.animate).toHaveBeenCalledOnce();
  });
  it("com movimento reduzido só muda o DOM", () => {
    reduce(true);
    const ul = list();
    const a = ul.firstElementChild;
    flip(ul, () => ul.append(a));
    expect(ul.lastElementChild).toBe(a);
    expect(a.animate).not.toHaveBeenCalled();
  });
  it("transition usa a API quando existe", () => {
    const update = vi.fn();
    expect(transition(update, {})).toBeNull();
    const doc = { startViewTransition: vi.fn((f) => (f(), "vt")) };
    expect(transition(update, doc)).toBe("vt");
    expect(update).toHaveBeenCalledTimes(2);
  });
});
