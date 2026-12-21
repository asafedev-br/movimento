/** Agrupa palavras nas linhas que o navegador de fato desenhou. */
export function splitWords(text) {
  return text.trim().split(/\s+/).filter(Boolean);
}

/** Recebe o topo de cada palavra e devolve os índices agrupados por linha. */
export function groupLines(tops, tolerance = 2) {
  const lines = [];
  let last = null;
  tops.forEach((top, i) => {
    if (last === null || Math.abs(top - last) > tolerance) {
      lines.push([]);
      last = top;
    }
    lines.at(-1).push(i);
  });
  return lines;
}
