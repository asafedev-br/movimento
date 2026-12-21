/** FLIP: First, Last, Invert, Play. Aqui fica o "Invert". */
export function invert(first, last) {
  return {
    dx: first.left - last.left,
    dy: first.top - last.top,
    sx: last.width ? first.width / last.width : 1,
    sy: last.height ? first.height / last.height : 1,
  };
}

/** Embaralha sem alterar o original e nunca devolve a mesma ordem (quando há 2+ itens). */
export function shuffle(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.length > 1 && out.every((item, i) => item === list[i])) out.push(out.shift());
  return out;
}
