# SPEC: Carrossel Fotográfico Mobile-First no Hero da Home v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `09-carrossel-hero-mobile-first.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 5 (Evolução Editorial & Experiência — Alta)` |
| **Dependências** | `SPEC 05`, `SPEC 08`, `pesquisa-carrossel-e-referencias.md` |
| **Branch sugerida** | `feature/spec-09-10-11-carrossel-historia-modalidades` |
| **Arquivos-alvo** | `frontend/src/data/hero-slides.ts`, `frontend/src/lib/hero-carousel.ts`, `frontend/src/lib/__tests__/hero-carousel.spec.ts`, `frontend/src/sections/HeroSection.astro`, `frontend/src/sections/__tests__/HeroSection.spec.ts`, `frontend/src/pages/index.astro`, `frontend/src/pages/__tests__/index.spec.ts`, `frontend/src/data/__tests__/media-integrity.spec.ts` |

## Objetivo: Substituir a fotografia estática única da dobra inicial (`HeroSection`) por um carrossel fotográfico rotativo leve, 100% acessível (WAI-ARIA APG) e Mobile-First 4G exibindo 5 registros HD reais de 2017–2020 sob o título e os CTAs estáveis da Home.

## Entidades
- HeroSlide { id: string!, year: 2017 | 2018 | 2019 | 2020!, editionLabel: string!, caption: string!, image: ImageMetadata!, alt: string! }
- HeroCarouselState { currentIndex: number!, totalSlides: number!, userPaused: boolean!, hoverPaused: boolean!, focusPaused: boolean!, docHidden: boolean!, reducedMotion: boolean! }
- HeroCarouselController { goTo: (index: number, source: 'auto' | 'manual') => void, next: (source?: 'auto' | 'manual') => void, prev: () => void, toggleUserPause: () => void, isAutoplayActive: () => boolean, destroy: () => void }

## Pré-condições
PC1: `SPEC 01` a `SPEC 08` concluídas em `develop`; todas as fotos em `frontend/src/assets/media/` normalizadas com EXIF `orientation === 1`.
PC2: `pesquisa-carrossel-e-referencias.md` consolida a decisão ADR-08 (Vanilla TS zero-dependency + crossfade via classes Tailwind + `<Picture />` com `IMAGE_PRESETS.hero`).

## Regras
R1: **Curadoria Real HD dos 5 Slides (2017–2020):**
  - Centralizar os IDs curados em `frontend/src/data/hero-slides.ts` (5 fotos paisagem HD reais da coleção `gallery` cobrindo 2017, 2018, 2019 e 2020: `2020-rap-celebracao-noturna`, `2019-premiados-terceira-edicao`, `2018-freestep-premiados-quadra`, `2017-evento-quadra-coberta-01`, `2017-evento-piso-quadra`).
  - Todas as fotos do carrossel DEVEM ter lado maior `>= 1080px`, `orientation === 1`, nenhuma referência a `*_thumb.jpg`, e utilizar `<Picture />` com `IMAGE_PRESETS.hero`, `getResponsiveWidths(image.width, 'hero')`, `getObjectPositionForImage(image.width, image.height)` e `quality={88}`.
  - Degradação graciosa: se `slides.length <= 1` (ou prop legada `heroImage` usada isoladamente em testes), renderizar apenas a imagem única sem controles de carrossel.

R2: **Arquitetura "Texto Estático, Cenário Vivo" & Scrim Legível:**
  - Manter `<h1>`, badge de status, subheadline, metadados territoriais e CTAs **fixos** sobre o palco fotográfico (sem rotacionar título ou botões — evita *banner blindness* e garante único `<h1>`).
  - Exibir na barra de controle discreta o contador monoespaçado (`01 / 05`) e a legenda documental do slide ativo (`data-carousel-caption`, ex: `"4ª Edição (2020) • Celebração das Crews"`).
  - Aplicar scrim direcional em `asfalto` (`from-asfalto via-asfalto/45 to-asfalto/15`) + textura `.bg-grain`, mantendo estética 100% Dark Street (zero `bg-lambe`, zero `style=` inline).

R3: **Blindagem de LCP & Economia 4G:**
  - **Slide 0 (ativo no HTML estático):** visível imediatamente (`data-active="true"`, `opacity-100`, sem `hidden`, sem `inert`), com `<Picture loading="eager" fetchpriority="high" decoding="sync" />`.
  - **Slides `1..N`:** renderizados inicialmente com `hidden`, `inert`, `aria-hidden="true"`, `data-active="false"`, `opacity-0` e `<Picture loading="lazy" fetchpriority="low" decoding="async" />` — impedindo o Chromium de disparar downloads concorrentes em 4G durante o primeiro paint.

R4: **Acessibilidade WAI-ARIA APG & Ergonomia Mobile (`>= 48px`):**
  - Container semântico com `role="region"`, `aria-roledescription="carousel"` e `aria-label="Fotos históricas do Encontro Cultural de Ouro Branco"`.
  - Cada slide com `role="group"`, `aria-roledescription="slide"` e `aria-label="Foto X de N"`.
  - Live region (`data-carousel-status`, `.sr-only`) inicia com `aria-live="off"` (não interrompe leitor de tela durante autoplay) e muda para `aria-live="polite"` apenas em navegação manual.
  - Barra de controles sempre visível em mobile (`360px–430px`, sem depender de hover): botões **Pausar/Reproduzir** (`data-carousel-toggle`, `aria-pressed`), **Foto anterior** (`data-carousel-prev`), **Próxima foto** (`data-carousel-next`) e **indicadores de slide** (`data-carousel-dot="i"`, `aria-current="true"` no ativo) — **todos** com `type="button"`, `data-hero-carousel-control=""` e alvo tátil mínimo `min-h-12` (`>= 48px`).
  - Navegação por teclado (`ArrowLeft` / `ArrowRight`) nos controles e gesto **swipe horizontal** via Pointer Events (`|dx| >= 40px` e `|dx| > |dy| * 1.2`) com `touch-pan-y` para nunca bloquear scroll vertical.

R5: **Autoplay Inteligente, `prefers-reduced-motion` & Lifecycle `ClientRouter`:**
  - Intervalo padrão de `4500ms` (`data-autoplay-ms="4500"`).
  - Autoplay **somente** roda quando `!userPaused && !hoverPaused && !focusPaused && !docHidden && totalSlides > 1`.
  - Se `window.matchMedia('(prefers-reduced-motion: reduce)').matches === true`, `userPaused` nasce `true` (`aria-pressed="true"` no botão pausar), transições respeitam `motion-reduce:transition-none`, e o usuário pode fazer opt-in manual clicando no botão toggle.
  - Pausa contextual automática em `pointerenter` (`pointerType === 'mouse'` apenas) escopada à barra `[data-carousel-controls]` (nunca no container full-viewport `root`, para não congelar o carrossel quando o cursor descansa sobre a foto do Hero), em foco por teclado (`focusin` sem `pointerdown` prévio — nunca congelando em cliques de mouse/toque), e em `document.visibilityState === 'hidden'`.
  - Se o usuário clicou em Pausar (`userPaused = true`), sair do hover/foco ou voltar para a aba **NUNCA** retoma o autoplay; se o usuário clicou em Reproduzir (`userPaused = false`), o autoplay retoma imediatamente limpando pausas contextuais transitórias.
  - Limpeza completa via `AbortController` + `clearInterval` em `astro:before-swap` e inicialização idempotente em `astro:page-load` sem resetar o timer de instâncias já montadas no mesmo DOM.

## Exemplo (User stories)
E1: Dado um visitante abrindo `/` no celular (390px, 4G) Quando o Hero carrega Então vê imediatamente a foto HD da 4ª Edição (`eager`, `fetchpriority="high"`) com título e CTAs legíveis, enquanto as demais 4 fotos permanecem `hidden` e `lazy` até a troca automática (6s) ou manual.
E2: Dado um visitante no celular deslizando o dedo horizontalmente no Hero ou tocando no botão "Próxima foto" Quando interage com o carrossel Então o slide avança suavemente para a foto seguinte, atualiza o contador (`02 / 05`), a legenda documental e anuncia na live region (`aria-live="polite"`).
E3: Dado um visitante que clicou em "Pausar apresentação automática de fotos" Quando move o mouse para fora ou alterna de aba e volta Então o carrossel permanece pausado respeitando sua escolha.
E4: Dado um usuário com `prefers-reduced-motion: reduce` ativo no sistema Quando acessa `/` Então o carrossel NÃO troca fotos automaticamente, mas continua permitindo navegação manual via setas, indicadores e teclado.
E5: Dado um usuário navegando de `/` para `/acervo` via `ClientRouter` Quando o evento `astro:before-swap` dispara Então o timer e todos os event listeners do carrossel são destruídos sem vazamento de memória.

## Invariantes (o que nunca pode quebrar)
I1: ZERO bibliotecas externas de carrossel adicionadas ao `package.json` (Vanilla TS puro).
I2: ZERO atributo `style=` inline em `HeroSection.astro` ou nos slides (toda transição via classes Tailwind/atributos semânticos).
I3: Apenas o Slide 0 usa `loading="eager"` e `fetchpriority="high"`; todos os slides `1..N` iniciam com `hidden`, `inert`, `aria-hidden="true"` e `loading="lazy"`.
I4: ZERO botões mortos na Home — todo `<button>` no Hero pertence exclusivamente aos controles semânticos do carrossel (`[data-hero-carousel-control]`), jamais aninhado dentro de `<a>`.
I5: Todos os 5 slides do Hero possuem foto real `>= 1080px` e `orientation === 1`, sem `*_thumb.jpg`.
I6: Estética 100% Dark Street preservada (`0` ocorrências de `bg-lambe`) e zero overflow horizontal (`overflow-x-clip`).

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1, I5):** Teste em `frontend/src/data/__tests__/media-integrity.spec.ts` validando que todos os IDs em `HERO_SLIDE_IDS` existem na coleção `gallery` como `type: 'image'`, cobrem os 4 anos (`2017`–`2020`), possuem `longestEdge >= 1080px`, `orientation === 1` e não usam `*_thumb.jpg`.
- [x] **T2 (Ref: R1, R2, R3, R4, I2, I3, I4):** Testes em `frontend/src/sections/__tests__/HeroSection.spec.ts` via `renderAstro()` validando região `aria-roledescription="carousel"`, 5 slides (`role="group"`), Slide 0 `eager/high` visível, Slides 1..4 `hidden`/`inert`/`lazy`, controles táteis `min-h-12` (`Pausar`, `Anterior`, `Próxima`, dots), contador `01 / 05`, zero `style=` inline e degradação graciosa para 1 slide.
- [x] **T3 (Ref: R4, R5, E2, E3, E4, E5):** Testes unitários em `frontend/src/lib/__tests__/hero-carousel.spec.ts` (Vitest + `happy-dom` + `vi.useFakeTimers()`) cobrindo: avanço automático a cada `6000ms`, loop circular, navegação manual (`next`/`prev`/dots/`ArrowLeft`/`ArrowRight`), `aria-live="off"` no auto vs `"polite"` no manual, `userPaused` prevalecendo sobre `pointerleave`/`focusout`/`visibilitychange`, `prefers-reduced-motion: reduce`, swipe horizontal (`PointerEvent`, ignorando vertical) e cleanup em `astro:before-swap`.
- [x] **T4 (Ref: R3, I3, I4):** Atualização de `frontend/src/pages/__tests__/index.spec.ts` validando o Hero Carousel integrado na Home (5 slides reais, LCP único no slide 0, zero botões fora de `[data-hero-carousel-control]`, zero `style=` inline).
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde — 40 arquivos / 153 testes) e `cd frontend && npm run build` (0 erros — 10 páginas estáticas).

## Fora do escopo
- Adicionar bibliotecas externas de carrossel (Embla, Swiper, Splide, Slick).
- Rotacionar `<h1>`, subheadline ou CTAs por slide (texto principal permanece fixo).
- Inserir vídeos MP4 no carrossel do Hero (vídeos permanecem sob demanda via `VideoFacade`).
- Inventar fotos ou usar bancos externos (100% acervo real 2017–2020).
