/** Curvas de easing. Funções puras: recebem t em [0,1] e devolvem o progresso. */

/** Equivalente ao cubic-bezier() do CSS. */
export function cubicBezier(x1, y1, x2, y2) {
  const axis = (a, b) => (s) => ((1 - 3 * b + 3 * a) * s + (3 * b - 6 * a)) * s * s + 3 * a * s;
  const x = axis(x1, x2);
  const y = axis(y1, y2);
  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    // bisseção: x(s) é monótona quando x1 e x2 estão em [0,1]
    let lo = 0, hi = 1, s = t;
    for (let i = 0; i < 32; i++) {
      s = (lo + hi) / 2;
      if (x(s) < t) lo = s; else hi = s;
    }
    return y(s);
  };
}

export const curves = {
  linear: [0, 0, 1, 1],
  suaveSaida: [0.22, 1, 0.36, 1],
  suaveEntrada: [0.64, 0, 0.78, 0],
  vaiEVolta: [0.65, 0, 0.35, 1],
  antecipa: [0.36, -0.4, 0.66, 1],
  passaDoPonto: [0.34, 1.56, 0.64, 1],
};

/** Posições em intervalos de tempo iguais: é a "carta de espaçamento" do animador. */
export function spacing(ease, frames) {
  return Array.from({ length: frames + 1 }, (_, i) => ease(i / frames));
}
