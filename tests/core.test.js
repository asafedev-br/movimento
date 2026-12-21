import { describe, it, expect } from "vitest";
import { cubicBezier, curves, spacing } from "../src/core/easing.js";
import { springStep, atRest, springCurve, presets } from "../src/core/spring.js";
import { wrap, marqueeVelocity, damp } from "../src/core/marquee.js";
import { magneticOffset } from "../src/core/magnetic.js";
import { splitWords, groupLines } from "../src/core/lines.js";
import { invert, shuffle } from "../src/core/flip.js";

describe("easing", () => {
  it("fixa as pontas", () => {
    for (const c of Object.values(curves)) {
      const f = cubicBezier(...c);
      expect([f(-1), f(0), f(1), f(2)]).toEqual([0, 0, 1, 1]);
    }
  });
  it("linear é identidade e simétrica cruza o meio", () => {
    expect(cubicBezier(...curves.linear)(0.3)).toBeCloseTo(0.3, 6);
    expect(cubicBezier(...curves.vaiEVolta)(0.5)).toBeCloseTo(0.5, 6);
  });
  it("antecipa recua e passaDoPonto ultrapassa", () => {
    expect(Math.min(...spacing(cubicBezier(...curves.antecipa), 40))).toBeLessThan(0);
    expect(Math.max(...spacing(cubicBezier(...curves.passaDoPonto), 40))).toBeGreaterThan(1);
  });
  it("spacing devolve quadros + 1", () => expect(spacing((t) => t, 4)).toEqual([0, 0.25, 0.5, 0.75, 1]));
});

describe("mola", () => {
  const regimes = { sub: { stiffness: 100, damping: 4 }, critico: { stiffness: 100, damping: 20 }, super: { stiffness: 100, damping: 40 } };
  for (const [name, config] of Object.entries(regimes)) {
    it(`${name}: um passo grande equivale a muitos pequenos`, () => {
      let small = { x: 0, v: 3 };
      for (let i = 0; i < 100; i++) small = springStep(small, 1, 0.005, config);
      const big = springStep({ x: 0, v: 3 }, 1, 0.5, config);
      expect(big.x).toBeCloseTo(small.x, 8);
      expect(big.v).toBeCloseTo(small.v, 8);
    });
    it(`${name}: assenta no alvo`, () => expect(atRest(springStep({ x: 0, v: 0 }, 5, 20, config), 5)).toBe(true));
  }
  it("usa padrões e não está em repouso no começo", () => {
    expect(atRest(springStep({ x: 0, v: 0 }, 1, 0.016), 1)).toBe(false);
  });
  it("só a subamortecida passa do ponto", () => {
    expect(Math.max(...springCurve(presets.elastica))).toBeGreaterThan(1.1);
    expect(Math.max(...springCurve(regimes.super))).toBeLessThanOrEqual(1);
    expect(springCurve(presets.suave, { samples: 10 })).toHaveLength(11);
  });
});

describe("letreiro", () => {
  it("mantém o deslocamento no intervalo", () => {
    expect(wrap(-250, 100)).toBe(-50);
    expect(wrap(30, 100)).toBe(-70);
    expect(wrap(10, 0)).toBe(0);
  });
  it("acelera, inverte e respeita o teto", () => {
    expect(marqueeVelocity(60, 100)).toBe(100);
    expect(marqueeVelocity(60, -100)).toBe(-100);
    expect(marqueeVelocity(60, 1e6)).toBe(1200);
  });
  it("damp aproxima sem passar", () => {
    expect(damp(0, 10, 5, 0)).toBe(0);
    expect(damp(0, 10, 5, 10)).toBeCloseTo(10);
  });
});

describe("magnético", () => {
  const rect = { left: 0, top: 0, width: 100, height: 40 };
  it("é zero fora do raio", () => expect(magneticOffset({ x: 400, y: 20 }, rect)).toEqual({ x: 0, y: 0 }));
  it("puxa na direção do ponteiro", () => {
    const o = magneticOffset({ x: 90, y: 20 }, rect);
    expect(o.x).toBeCloseTo(14);
    expect(o.y).toBe(0);
  });
  it("enfraquece com a distância até a borda", () => {
    expect(magneticOffset({ x: 140, y: 20 }, rect).x).toBeCloseTo(90 * 0.35 * 0.5);
  });
});

describe("linhas e flip", () => {
  it("separa palavras e agrupa por topo", () => {
    expect(splitWords("  um  dois\ntrês ")).toEqual(["um", "dois", "três"]);
    expect(splitWords("   ")).toEqual([]);
    expect(groupLines([0, 1, 20, 21, 40])).toEqual([[0, 1], [2, 3], [4]]);
  });
  it("inverte posição e escala", () => {
    expect(invert({ left: 10, top: 20, width: 50, height: 10 }, { left: 0, top: 0, width: 100, height: 0 })).toEqual({ dx: 10, dy: 20, sx: 0.5, sy: 1 });
    expect(invert({ left: 0, top: 0, width: 5, height: 5 }, { left: 0, top: 0, width: 0, height: 5 }).sx).toBe(1);
  });
  it("embaralha sem mutar e nunca repete a ordem", () => {
    const list = [1, 2, 3];
    const out = shuffle(list, () => 0.999);
    expect(out).not.toEqual(list);
    expect([...out].sort()).toEqual(list);
    expect(list).toEqual([1, 2, 3]);
    expect(shuffle([1])).toEqual([1]);
  });
});
