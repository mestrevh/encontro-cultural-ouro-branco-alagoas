# Pesquisa Consolidada — Carrosséis no GitHub & Sites de Referência de Eventos (Onda 5)

> **Propósito:** Síntese técnica e editorial gerada pela equipe multiagente de pesquisa e auditoria para fundamentar as **Specs 09, 10 e 11** do portal **ECOB (Encontro Cultural de Ouro Branco - AL)** — 100% Mobile-First, estética Dark Street e zero dados fictícios.

---

## 1. Pesquisa no GitHub: Arquitetura de Carrosséis de Imagens

### 1.1 Repositórios e Padrões Analisados
| Repositório | Referência GitHub | Abordagem / Destaque | Decisão para o ECOB |
| --- | --- | --- | --- |
| `w3c/aria-practices` | `https://github.com/w3c/aria-practices` | Padrão normativo **WAI-ARIA APG Carousel** (`aria-roledescription`, pausa/play, pausa em foco/hover, `aria-live` dinâmico, `inert`). | **Adotado integralmente** como contrato semântico da SPEC 09. |
| `argyleink/gui-challenges` | `https://github.com/argyleink/gui-challenges` | Padrão Chrome/web.dev: `touch-action: pan-y`, `inert`, progressive enhancement e respeito a `prefers-reduced-motion`. | **Adotado** na ergonomia tátil mobile e CSS nativo. |
| `davidjerleke/embla-carousel` | `https://github.com/davidjerleke/embla-carousel` | Headless TS (~7–8 KB gzip com plugins Fade/Autoplay). | **Dispensado no Hero:** overkill para crossfade full-bleed e gera alto atrito de mocks no `happy-dom`. |
| `splidejs/splide` | `https://github.com/splidejs/splide` | Slider baterias-inclusas (~13–17 KB gzip) com CSS próprio. | **Dispensado:** pesado para orçamento 4G e conflita com `@theme` Tailwind v4. |
| `rcbyr/keen-slider` | `https://github.com/rcbyr/keen-slider` | Touch slider (~5.5 KB gzip) focado em arraste de cards. | **Dispensado:** não entrega semântica WAI-ARIA APG pronta. |
| `starwind-ui/starwind-ui` | `https://github.com/starwind-ui/starwind-ui` | Componentes Astro + Tailwind encapsulando Embla. | Referência de encapsulamento Astro, sem adotar dependência Embla. |
| `blaze-slider/blaze-slider` / `mmdevcodes/a11y-slider` | GitHub | Foco em leveza extrema (~2 KB) e zero CLS. | Inspira nosso controlador Vanilla TS zero-dep (~1.5–2 KB gzip). |

### 1.2 Decisão Arquitetural (ADR-08 — Carrossel Hero Zero-Dependency)
- **Abordagem escolhida:** **Vanilla TypeScript + Crossfade via classes Tailwind** (`frontend/src/lib/hero-carousel.ts`), zero dependências npm novas e zero `style=` inline.
- **Blindagem de LCP em 4G (comportamento Blink/Chromium):**
  - `opacity: 0` sozinho NÃO impede fetch de `loading="lazy"` em imagens dentro da viewport.
  - Portanto, **Slide 0 (LCP)** nasce visível sem `hidden`, com `loading="eager"`, `fetchpriority="high"`, `decoding="sync"`.
  - **Slides 1..N** nascem com `hidden`, `inert`, `aria-hidden="true"`, `loading="lazy"`, `fetchpriority="low"`, `decoding="async"` — só têm `hidden` removido na transição (ou pré-aquecimento pós-`load`), garantindo **zero disputa com o LCP**.
- **Ciclo de vida Astro `ClientRouter`:** `AbortController` único por instância + cleanup em `astro:before-swap` + inicialização idempotente em `astro:page-load` (evita timers duplicados e memory leaks).
- **Máquina de estados honesta:** separação explícita entre `userPaused` (pausa manual prevalece sempre), `hoverPaused` (somente `pointerType === 'mouse'` para não travar em telas touch), `focusPaused`, `docHidden` (`visibilitychange`) e `reducedMotion` (`prefers-reduced-motion: reduce`).

---

## 2. Pesquisa Fora do GitHub: Sites de Referência de Eventos & Cultura Urbana

### 2.1 Benchmarks de Hero Fotográfico em Eventos
- **Red Bull BC One** (`redbull.com/bc-one`), **Summer Dance Forever** (`summerdanceforever.com`), **The Legits Blast / Outbreak Europe** (`thelegitsblast.com`), **AFROPUNK** (`afropunk.com`), **Festival Rec-Beat** (`recbeat.com`), **Coquetel Molotov** (`coquetelmolotov.com.br`), **Rock in Rio** (`rockinrio.com`).
- **Padrão adotado ("Texto Estático, Cenário Vivo"):** `<h1>`, subtítulo, metadados territoriais e CTAs permanecem estáveis enquanto **apenas a fotografia real de fundo e a micro-legenda documental (`01 / 05 · 4ª Edição (2020)`)** alternam em crossfade suave sob scrim escuro direcional em `asfalto`. Isso evita *banner blindness* e garante leitura impecável em 360px–430px.

### 2.2 Benchmarks de Páginas de História & Linha do Tempo por Edição
- **Glastonbury Festival History** (`glastonburyfestivals.co.uk/history/`), **Montreux Jazz Festival** (`montreuxjazzfestival.com`), **Battle of the Year Archive** (`battleoftheyear.net`), **Museu da Cultura Hip Hop RS** (`museuhiphoprs.com.br`), **Notting Hill Carnival** (`nhcarnival.org`), **Primavera Sound — Relive** (`primaverasound.com`), **Festival MADA** (`madafestival.com`).
- **Padrões adotados para `/acervo` (SPEC 10):**
  1. **Ordem cronológica narrativa** (`2017 → 2018 → 2019 → 2020 → Próxima Edição`) — contar a história do começo ao futuro.
  2. **Espinha dorsal vertical à esquerda no mobile** (sem zig-zag apertado em 360px), evoluindo para grid editorial 2 colunas no desktop (`lg:`).
  3. **Barra sticky de salto rápido por ano (`2017 · 2018 · 2019 · 2020 · Próxima`)** com âncoras HTML nativas (`#capitulo-2017`...) e alvos táteis `>= 48px`.
  4. **Capítulos modulares preparados para expansão futura** no schema `editions/*.json` (`chapterLabel`, `storyParagraphs`, `storyStatus`), sem inventar textos nem quebrar o catálogo real de 59 registros.
  5. **Capítulo final "Próxima Edição"** em linha tracejada com acento `mandacaru`, alimentado por `EVENT_STATUS` (100% honesto).

### 2.3 Benchmarks de Apresentação de Modalidades (Dança Urbana & Street Culture)
- **The Legits Blast / Outbreak Europe**, **The Notorious IBE**, **and8.dance**, **Summer Dance Forever**, **Freestyle Session**, **Juste Debout**.
- **Padrões adotados (SPEC 11):** usar **"Modalidades"** como termo agregador claro na navegação principal, no CTA do Hero e na rota canônica `/modalidades` (abrangendo tanto batalhas competitivas de Breaking 1vs1/2vs2/Kids quanto Free Step e Cyphers abertas), preservando os nomes autênticos de rua (ex.: `Batalha Kids`) e mantendo redirects 301 de `/batalhas` e `/artistas` para `/modalidades`.

---

## 3. Curadoria Fotográfica HD Auditada para o Carrossel do Hero

Todas as 5 fotografias foram verificadas em disco via `sharp` (`orientation === 1`, `longestEdge >= 1080px`, paisagem wide, zero `*_thumb.jpg`, cobrindo as 4 edições históricas `2017`–`2020`):

| Slide | ID na Coleção `gallery` | Ano | Arquivo Real | Dimensões | Papel Narrativo |
| :---: | --- | :---: | --- | :---: | --- |
| **01 (LCP)** | `2020-rap-celebracao-noturna` | 2020 | `2020/rap4.jpg` | `4032×2268` | Celebração noturna das crews na 4ª Edição |
| **02** | `2019-premiados-terceira-edicao` | 2019 | `2019/principal.jpg` | `1080×661` | B-Boys premiados + brasão oficial Encontro Cultural OB |
| **03** | `2018-freestep-premiados-quadra` | 2018 | `2018/freestep1.jpg` | `2799×2268` | Free Step, Breaking & nova geração na 2ª Edição |
| **04** | `2017-evento-quadra-coberta-01` | 2017 | `2017/evento.jpg` | `4032×2268` | Origem do movimento na quadra coberta (1ª Edição) |
| **05** | `2017-evento-piso-quadra` | 2017 | `2017/evento2.jpg` | `4032×2268` | MC ao microfone e roda aberta no piso da quadra |
