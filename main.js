/** Liga os padrões de src/ às demonstrações da página. */
import { cubicBezier, curves, spacing } from "./src/core/easing.js";
import { springStep, springCurve, atRest } from "./src/core/spring.js";
import { shuffle } from "./src/core/flip.js";
import { createLoop, prefersReducedMotion } from "./src/dom/env.js";
import { springTo } from "./src/dom/spring-to.js";
import { magnetic } from "./src/dom/magnetic.js";
import { marquee } from "./src/dom/marquee.js";
import { revealLines } from "./src/dom/reveal.js";
import { flip } from "./src/dom/flip.js";
import { transition } from "./src/dom/transition.js";

const $ = (s) => document.querySelector(s);
const reduced = prefersReducedMotion();
const announce = (text) => ($("#status").textContent = text);

/* Título: cada letra é uma mola; os fantasmas azuis repetem posições passadas. */
function hero() {
  const word = $("#word");
  const config = { stiffness: 190, damping: 9 };
  const letters = [...word.textContent].map((char) => {
    const el = document.createElement("span");
    el.className = "letter";
    el.innerHTML = `<i>${char}</i><i>${char}</i><i>${char}</i><b>${char}</b>`;
    return { el, layers: [...el.children], state: { x: 0, v: 0 }, history: [], wait: 0 };
  });
  word.replaceChildren(...letters.map((l) => l.el));
  if (reduced) {
    for (const l of letters) l.layers.slice(0, 3).forEach((g) => g.remove());
    $("#drop").hidden = true;
    return;
  }
  const LAG = 5;
  const paint = (layer, { x, v }) => {
    const stretch = Math.min(Math.abs(v) / 4200, 0.22);
    layer.style.transform = `translateY(${x}px) scale(${1 - stretch * 0.6}, ${1 + stretch})`;
  };
  const step = (dt) => {
    let busy = false;
    for (const l of letters) {
      if (l.wait > 0) {
        l.wait -= dt;
        busy = true;
        continue;
      }
      l.state = springStep(l.state, 0, dt, config);
      if (atRest(l.state, 0, 0.3)) l.state = { x: 0, v: 0 };
      l.history.unshift(l.state);
      l.history.length = Math.min(l.history.length, LAG * 3 + 1);
      paint(l.layers[3], l.state);
      // fantasma mais antigo primeiro, com opacidade menor
      [3, 2, 1].forEach((age, i) => {
        const past = l.history[age * LAG] ?? l.state;
        paint(l.layers[i], past);
        l.layers[i].style.opacity = Math.abs(past.x - l.state.x) < 1 ? 0 : 0.75 - age * 0.18;
      });
      if (l.history.some((s) => s.x !== 0 || s.v !== 0)) busy = true;
    }
    return busy;
  };
  const loop = createLoop(step);
  const drop = () => {
    const height = word.offsetHeight;
    letters.forEach((l, i) => {
      l.state = { x: -height * 0.55, v: 0 };
      l.history = [];
      l.wait = i * 0.06;
      l.layers.forEach((layer) => paint(layer, l.state));
    });
    loop.start();
  };
  // #demo congela um instante da queda, para capturas de tela
  const freeze = () => {
    drop();
    loop.stop();
    for (let i = 0; i < 34; i++) step(1 / 60);
  };
  letters.forEach((l) => {
    const kick = () => {
      if (Math.abs(l.state.v) > 200) return;
      l.state = { x: l.state.x, v: -word.offsetHeight * 9 };
      loop.start();
    };
    l.el.addEventListener("pointerenter", kick);
    l.el.addEventListener("pointerdown", kick);
  });
  $("#drop").addEventListener("click", drop);
  document.fonts.ready.then(location.hash === "#demo" ? freeze : drop);
}

function easing() {
  const names = { linear: "Linear", suaveSaida: "Saída suave", suaveEntrada: "Entrada suave", vaiEVolta: "Vai e volta", antecipa: "Antecipa", passaDoPonto: "Passa do ponto" };
  const ball = $("#ball"), ticks = $("#ticks");
  const FRAMES = 18;
  ticks.append(...Array.from({ length: FRAMES + 1 }, () => document.createElement("i")));
  let ease, time = 0, visible = false;
  const select = (key) => {
    ease = cubicBezier(...curves[key]);
    time = 0;
    for (const b of $("#curves").children) b.setAttribute("aria-pressed", String(b.dataset.key === key));
    $("#bezier").textContent = `cubic-bezier(${curves[key].join(", ")})`;
    const points = spacing(ease, 60).map((y, i) => `${((i / 60) * 200).toFixed(1)} ${(200 - y * 200).toFixed(1)}`);
    $("#curve").setAttribute("d", `M${points.join("L")}`);
    spacing(ease, FRAMES).forEach((p, i) => (ticks.children[i].style.left = `${p * 100}%`));
    if (reduced) ball.style.left = "100%";
  };
  for (const [key, label] of Object.entries(names)) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.key = key;
    b.textContent = label;
    b.addEventListener("click", () => select(key));
    $("#curves").append(b);
  }
  select("suaveSaida");
  if (reduced) return;
  // 1,2 s de movimento e 0,5 s de pausa, só enquanto está na tela
  const loop = createLoop((dt) => {
    time = (time + dt) % 1.7;
    ball.style.left = `${ease(time / 1.2) * 100}%`;
    return visible;
  });
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) loop.start();
  }).observe($("#easing .stage"));
}

function spring() {
  const puck = $("#puck"), pad = $("#pad"), k = $("#k"), c = $("#c");
  const config = { stiffness: 260, damping: 11 };
  let at = { x: 0, y: 0 };
  const follower = springTo((x, y, vx, vy) => {
    at = { x, y };
    const s = Math.min(Math.hypot(vx, vy) / 5000, 0.3);
    const angle = Math.atan2(vy, vx);
    puck.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad) scale(${1 + s}, ${1 - s}) rotate(${-angle}rad)`;
  }, config);
  const update = () => {
    config.stiffness = Number(k.value);
    config.damping = Number(c.value);
    $("#k-out").textContent = k.value;
    $("#c-out").textContent = c.value;
    const d = springCurve(config).map((v, i) => `${(i / 90) * 300} ${(110 - v * 60).toFixed(1)}`);
    $("#springline").setAttribute("d", `M${d.join("L")}`);
  };
  k.addEventListener("input", update);
  c.addEventListener("input", update);
  update();

  let grab = null;
  puck.addEventListener("pointerdown", (e) => {
    puck.setPointerCapture(e.pointerId);
    grab = { x: e.clientX - at.x, y: e.clientY - at.y };
  });
  puck.addEventListener("pointermove", (e) => {
    if (!grab) return;
    const mx = pad.clientWidth / 2 - 36, my = pad.clientHeight / 2 - 36;
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));
    follower.jump(clamp(e.clientX - grab.x, mx), clamp(e.clientY - grab.y, my));
  });
  const release = () => {
    if (!grab) return;
    grab = null;
    follower.set(0, 0);
  };
  puck.addEventListener("pointerup", release);
  puck.addEventListener("pointercancel", release);
  // teclado: detail é 0 quando o clique vem de Enter ou Espaço
  puck.addEventListener("click", (e) => {
    if (e.detail !== 0) return;
    follower.jump(pad.clientWidth / 3, 0);
    follower.set(0, 0);
  });
}

function reveal() {
  const quote = $("#quote");
  let playing = false;
  const play = () => {
    if (playing) return;
    playing = true;
    revealLines(quote).done.then(() => (playing = false));
  };
  $("#replay").addEventListener("click", play);
  const observer = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    observer.disconnect();
    play();
  }, { threshold: 0.8 });
  document.fonts.ready.then(() => observer.observe(quote));
}

function reorder() {
  const tiles = $("#tiles"), toggle = $("#layout");
  $("#shuffle").addEventListener("click", () => {
    flip(tiles, () => tiles.append(...shuffle([...tiles.children])));
    announce(`Nova ordem: ${[...tiles.children].map((li) => li.textContent).join(", ")}`);
  });
  toggle.addEventListener("click", () => {
    flip(tiles, () => tiles.classList.toggle("list"));
    const list = tiles.classList.contains("list");
    toggle.setAttribute("aria-pressed", String(list));
    toggle.textContent = list ? "Ver em grade" : "Ver em lista";
  });
}

function pages() {
  const app = $("#app");
  const scenes = [
    ["A bola que quica", "Achata no impacto e estica na queda, sem perder volume."],
    ["O pêndulo", "Desacelera nas pontas e passa rápido pelo meio, em arco."],
    ["A folha caindo", "Vai e volta, cada vez um pouco mais baixo, nunca em linha reta."],
  ];
  const list = () => {
    app.innerHTML = `<ul class="scenes">${scenes.map(([t], i) => `<li><button type="button" data-i="${i}"><span>${t}</span></button></li>`).join("")}</ul>`;
  };
  const open = (i) => {
    const [title, text] = scenes[i];
    const source = app.querySelector(`[data-i="${i}"] span`);
    source.style.viewTransitionName = "cena";
    transition(() => {
      app.innerHTML = `<div class="detail"><h3 style="view-transition-name:cena">${title}</h3><p>${text}</p><button type="button" class="btn" data-back="${i}">Voltar</button></div>`;
      app.querySelector("button").focus({ preventScroll: true });
    });
  };
  const back = (i) => {
    transition(() => {
      list();
      const target = app.querySelector(`[data-i="${i}"]`);
      target.firstElementChild.style.viewTransitionName = "cena";
      target.focus({ preventScroll: true });
    });
  };
  app.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.dataset.back !== undefined) back(button.dataset.back);
    else open(button.dataset.i);
  });
  list();
  $("#vt-support").textContent = document.startViewTransition ? "Seu navegador tem suporte." : "Seu navegador não tem suporte: troca direta.";
}

/* Código para copiar: é o próprio arquivo que a página executa, então nunca desatualiza. */
function code() {
  const read = async (path) => {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`${res.status} em ${path}`);
    return res.text();
  };
  for (const box of document.querySelectorAll(".code")) {
    for (const path of box.dataset.files.split(" ")) {
      const details = document.createElement("details");
      details.innerHTML = `<summary>${path}</summary><button type="button" class="btn">Copiar</button><pre tabindex="0"><code></code></pre>`;
      const output = details.querySelector("code"), button = details.querySelector("button");
      details.addEventListener("toggle", async () => {
        if (!details.open || output.textContent) return;
        try {
          output.textContent = await read(path);
        } catch {
          output.textContent = "Não foi possível carregar o arquivo. Abra-o no repositório do GitHub.";
        }
      });
      button.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(output.textContent || (await read(path)));
          button.textContent = "Copiado";
          announce(`${path} copiado`);
        } catch {
          button.textContent = "Selecione o código e use Ctrl+C";
        }
        setTimeout(() => (button.textContent = "Copiar"), 2500);
      });
      box.append(details);
    }
  }
}

hero();
easing();
spring();
marquee($("#run"), { speed: 70 });
document.querySelectorAll(".magnet").forEach((el) => magnetic(el, { radius: 90 }));
reveal();
reorder();
pages();
code();
