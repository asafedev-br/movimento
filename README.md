# movimento

Sete padrões de animação para sites estáticos, em JavaScript puro, sem dependências e sem build.

**[Ver no ar](https://asafedev-br.github.io/movimento/)**

![Página do movimento, com o título em letras de mola e a demonstração de easing](docs/captura.png)

## O que resolve

Um site estático não precisa carregar uma biblioteca grande para ter movimento bem feito. Aqui cada padrão é um arquivo pequeno para copiar, com a matemática separada do DOM e testada.

| Padrão | Função | Arquivos |
|---|---|---|
| Easing (`cubic-bezier` em JS) | `cubicBezier`, `spacing` | `core/easing.js` |
| Mola física | `springStep`, `springTo` | `core/spring.js`, `dom/spring-to.js` |
| Letreiro ligado ao scroll | `marquee` | `dom/marquee.js`, `core/marquee.js` |
| Botão magnético | `magnetic` | `dom/magnetic.js`, `core/magnetic.js` |
| Revelação por linhas | `revealLines` | `dom/reveal.js`, `core/lines.js` |
| Reordenação com FLIP | `flip` | `dom/flip.js`, `core/flip.js` |
| Transição de página | `transition` | `dom/transition.js` |

Os arquivos de `dom/` importam `dom/env.js`. Copie mantendo as pastas `core/` e `dom/`.

```js
import { magnetic } from "./src/dom/magnetic.js";

const desligar = magnetic(document.querySelector(".botao"), { radius: 90 });
```

Para a revelação por linhas, inclua também uma classe `.sr-only` no CSS (há uma em `css/site.css`).

## Como rodar

```bash
npm install
npm start               # servidor local
npm run test:coverage   # testes com cobertura
```

## Decisões

| Decisão | Motivo |
|---|---|
| Mola resolvida de forma analítica | O resultado não muda com a taxa de quadros e não explode quando a aba volta do segundo plano. |
| `core/` sem DOM, `dom/` como camada fina | A matemática é testada sem navegador. |
| O código exibido na página é o próprio arquivo em execução | A documentação não desatualiza. |
| Propriedade `translate` no magnético e no letreiro | Não sobrescreve um `transform` que o seu CSS já use. |
| Magnetismo ignora toque | No dedo não existe aproximação antes do clique. |
| Revelação devolve o texto simples ao terminar | As linhas se refazem sozinhas ao redimensionar e a seleção de texto continua normal. |
| `prefers-reduced-motion` tratado em cada padrão | Quem copiar um arquivo leva a acessibilidade junto. |

## Limites honestos

- Testado em navegador real apenas no Chrome para desktop. Firefox, Safari e aparelhos de toque não foram testados.
- O modo de movimento reduzido é coberto por testes automatizados, não por teste visual.
- `flip` anima os filhos diretos do contêiner; itens novos ou removidos não são animados.
- `revealLines` trabalha com texto puro: marcação interna, como links, é perdida durante a animação e depois.
- As fontes da página vêm do Google Fonts. Os padrões não dependem delas.

## Licença

MIT
