# SPEC: Design System "Sertão Encontra a Rua" & Primitivas UI v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `02-design-system-sertao-rua.md` |
| **Status** | `Pronta para TDD` |
| **Onda / Prioridade** | `Onda 1 (Fundação)` |
| **Dependências** | `SPEC 01` |
| **Branch sugerida** | `feature/spec-02-design-system` |
| **Arquivos-alvo** | `frontend/astro.config.mjs`, `frontend/src/styles/global.css`, `frontend/src/components/ui/Button.astro`, `frontend/src/components/ui/Badge.astro`, `frontend/src/components/ui/SectionWrapper.astro`, `frontend/src/components/ui/TickerMarquee.astro`, `frontend/src/components/ui/__tests__/*.spec.ts` |

## Objetivo: Substituir a estética SaaS azul genérica pelo Design System autoral "Sertão Encontra a Rua" em Tailwind CSS v4 (`@theme` HSL), fontes self-hosted via Astro 7 Fonts API e primitivas UI acessíveis.

## Entidades
- ThemeTokenSet { asfalto: HSL!, pedra: HSL!, grafite: HSL!, algodao: HSL!, poeira: HSL!, ouro: HSL!, terracota: HSL!, mandacaru: HSL!, lambe: HSL!, tinta: HSL!, barroEscuro: HSL! }
- FontStack { display: 'Big Shoulders Display' (800, 900)!, sans: 'Plus Jakarta Sans' (400, 500, 700)!, mono: 'JetBrains Mono' (500, 700)! }
- ButtonProps { variant?: 'primary' | 'secondary' | 'ghost' | 'lambe', size?: 'sm' | 'md' | 'lg', href?: string, target?: '_blank' | '_self', type?: 'button' | 'submit' | 'reset', disabled?: boolean, ariaLabel?: string, class?: string }
- BadgeProps { tone?: 'ouro' | 'terracota' | 'mandacaru' | 'neutro' | 'lambe', pulse?: boolean, class?: string }
- SectionWrapperProps { id?: string, surface?: 'asfalto' | 'pedra' | 'lambe', bordered?: boolean, grain?: boolean, class?: string }
- TickerMarqueeProps { items: string[]! (length >= 1), surface?: 'ouro' | 'terracota' | 'pedra', speed?: 'normal' | 'slow' }

## Pré-condições
PC1: `SPEC 01` concluída e mesclada em `develop` (`npm run build` com Vite 8 funcionando e helper `renderAstro()` operacional).
PC2: `frontend/src/styles/global.css` atualmente utiliza paleta azul SaaS (`#3b82f6` / `#0f172a`) e declara `Inter`/`Outfit` sem carregá-las.
PC3: `Button.astro` atual renderiza sempre `<button>`, o que induziu HTML inválido `<a href="..."><Button /></a>` nas páginas.

## Regras
R1: Se `frontend/src/styles/global.css` definir tokens de cor -> DEVE declarar os tokens HSL exatos da direção "Sertão Encontra a Rua" no bloco `@theme` do Tailwind v4:
  - `--color-asfalto: hsl(40 11% 5%);` (`#0F0E0C`)
  - `--color-pedra: hsl(36 11% 9%);` (`#1A1815`)
  - `--color-grafite: hsl(36 13% 15%);` (`#2A2620`)
  - `--color-algodao: hsl(42 41% 94%);` (`#F5F1E8`)
  - `--color-poeira: hsl(38 16% 69%);` (`#BDB4A4`)
  - `--color-ouro: hsl(42 91% 57%);` (`#F5B82E`)
  - `--color-terracota: hsl(16 86% 58%);` (`#F06A3A`)
  - `--color-mandacaru: hsl(83 78% 55%);` (`#A3E635`)
  - `--color-lambe: hsl(38 42% 91%);` (`#F3ECE0`)
  - `--color-tinta: hsl(40 10% 6%);` (`#12110F`)
  - `--color-barro-escuro: hsl(14 80% 40%);` (`#B83B14`)
R2: Se as fontes tipográficas forem configuradas -> utilizar a **Astro 7 Fonts API** (ou fallback `@fontsource` self-hosted caso a API exija provedor indisponível offline, nunca CDN externa bloqueante) para servir localmente `Big Shoulders Display` (800, 900), `Plus Jakarta Sans` (400, 500, 700) e `JetBrains Mono` (500, 700), mapeando `--font-display`, `--font-sans` e `--font-mono` no `@theme`.
R3: Se o usuário tiver `prefers-reduced-motion: reduce` ativo no SO -> `global.css` DEVE desabilitar/reduzir animações, transições de entrada (`opacity` sempre `1` imediato) e pausar o marquee do `TickerMarquee`.
R4: Se `Button.astro` receber a prop `href` -> DEVE renderizar uma tag `<a>` estilizada como botão (e adicionar `rel="noopener noreferrer"` automaticamente quando `target="_blank"`). Se NÃO receber `href` -> DEVE renderizar uma tag `<button type={type ?? 'button'}>`.
R5: Se `Button.astro` for renderizado em telas touch/mobile -> DEVE ser **Mobile-First** garantindo altura/área tátil mínima de `48px` no mobile (`min-h-12` em `md`/`lg` e `min-h-11` em `sm`, com largura amigável ao polegar) e anel de foco visível (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro`).
R5b: Se qualquer componente UI do Design System definir espaçamento, tipografia ou layout -> DEVE partir do viewport mobile (`360px–430px`) como padrão sem prefixo (escalando progressivamente com `sm:`, `md:`, `lg:`) e garantir zero overflow horizontal (`overflow-x-clip`).
R6: Se `SectionWrapper.astro` receber `surface="lambe"` -> DEVE aplicar fundo `bg-lambe` e texto `text-tinta` com contraste >= 7:1; se `surface="asfalto"` ou `"pedra"` -> fundo escuro quente e texto `text-algodao`; se `bordered={true}` -> bordas editoriais zine `border-grafite` (ou `border-tinta/20` sobre lambe); se `grain={true}` -> aplicar textura de grão via utilitário CSS com SVG inline leve (`opacity <= 0.05`, `pointer-events-none`).
R7: Se `TickerMarquee.astro` receber uma lista de textos (`items`) -> DEVE renderizar a faixa principal acessível a leitores de tela e duplicar visualmente a faixa com `aria-hidden="true"` apenas para o loop CSS infinito, sem JavaScript client-side.
R8: Se `Badge.astro` receber `tone="mandacaru"` ou `pulse={true}` -> o indicador pulsante DEVE ser decorativo (`aria-hidden="true"`) e parar de pulsar sob `prefers-reduced-motion: reduce`.

## Exemplo (User stories)
E1: Dado `Button.astro` com `href="/acervo"` Quando renderizado via `renderAstro` Então `getByRole('link', { name: ... })` retorna um elemento `<a>` com `href="/acervo"` e NÃO existe nenhum `<button>` interno.
E2: Dado `Button.astro` sem `href` Quando renderizado via `renderAstro` Então `getByRole('button', { name: ... })` retorna um `<button type="button">` e suporta `disabled`.
E3: Dado `SectionWrapper.astro` com `surface="lambe"` e `id="programacao"` Quando renderizado Então existe uma `<section id="programacao">` com classes da superfície clara Papel Lambe-Lambe e conteúdo do slot preservado.
E4: Dado `TickerMarquee.astro` com `items={['BREAKING', 'FREE STEP', 'OURO BRANCO - AL']}` Quando renderizado Então o texto aparece exatamente uma vez na árvore de acessibilidade (cópia do loop marcada com `aria-hidden="true"`) e zero `<script>` é emitido.

## Invariantes (o que nunca pode quebrar)
I1: ZERO atributos `style="..."` inline em qualquer componente UI criado ou atualizado.
I2: ZERO cores hex hardcoded (`#3b82f6`, `#0f172a`, etc.) nos arquivos `.astro`; todas as cores vêm dos tokens semânticos `@theme`.
I3: Todo contraste texto/fundo dos tokens oficiais DEVE atingir no mínimo WCAG AA (4.5:1 texto normal, 3:1 texto grande/UI) — especialmente `algodao` em `asfalto`/`pedra`, `tinta` e `barro-escuro` em `lambe`, e `tinta` em `ouro`/`mandacaru`.
I4: Nenhum conteúdo pode ficar permanentemente invisível (`opacity: 0`) caso animações CSS sejam desativadas por `prefers-reduced-motion: reduce`.

## Plano TDD & Critérios de Aceite
- [ ] **T1 (Ref: R1, R3, I2, I4):** Teste em `frontend/src/styles/__tests__/design-tokens.spec.ts` validando a presença dos 11 tokens HSL "Sertão Encontra a Rua" e da media query `@media (prefers-reduced-motion: reduce)` em `global.css`, além da ausência de `#3b82f6` e `#0f172a`.
- [ ] **T2 (Ref: R4, R5, E1, E2):** Reescrever `frontend/src/components/ui/__tests__/Button.spec.ts` usando `renderAstro()` + `@testing-library/dom` cobrindo: render como `<button type="button">` sem `href`, render como `<a href="...">` com `href`, `rel="noopener noreferrer"` automático com `target="_blank"`, estado `disabled` e variantes (`primary`, `secondary`, `ghost`, `lambe`).
- [ ] **T3 (Ref: R8):** Teste em `frontend/src/components/ui/__tests__/Badge.spec.ts` validando renderização do texto do slot, tons disponíveis e marcação `aria-hidden="true"` no ponto pulsante decorativo.
- [ ] **T4 (Ref: R6, E3, I1):** Teste em `frontend/src/components/ui/__tests__/SectionWrapper.spec.ts` validando `<section>`, `id`, superfícies `asfalto`/`pedra`/`lambe`, slot e ausência de atributo `style` inline.
- [ ] **T5 (Ref: R7, E4):** Teste em `frontend/src/components/ui/__tests__/TickerMarquee.spec.ts` validando itens visíveis, `aria-hidden="true"` na duplicata do loop e ausência de `<script>`.
- [ ] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros, fontes empacotadas sem erro).

## Fora do escopo
- Alterar as rotas/conteúdo de `index.astro`, `programacao.astro`, `sobre.astro` ou criar `/acervo` (responsabilidade das Specs `05`, `06` e `07`).
- Implementar `Header`, `BottomNav`, `Footer` ou `BaseLayout` (responsabilidade da `SPEC 03`).
- Adicionar tema light/dark alternável manualmente por toggle — a estética do ECOB usa intencionalmente o ritmo editorial fixo 75% Asfalto/Pedra e 25% Papel Lambe-Lambe (ADR-03).
