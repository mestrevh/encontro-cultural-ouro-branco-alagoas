# Brainstorm Consolidado, Referências & Decisões Arquiteturais (ECOB)

> **Propósito:** Documento de referência técnica e criativa que fundamenta todas as Specs do projeto **Encontro Cultural de Ouro Branco - Alagoas (ECOB)** na transição para **Spec-Driven Development (SDD + TDD)**.

---

## 1. Diagnóstico do Estado Atual do Repositório

### 1.1 O que já existe e funciona
- **Stack em `frontend/`:** Astro `7.2.4`, Tailwind CSS `4.0.0` (`@tailwindcss/vite 4.3.0`), TypeScript `strict`, Vitest `4.1.11`, Wrangler `4.98.0`.
- **Suíte de testes atual:** 9 arquivos de teste (15 testes passando em `cd frontend && npm run test`).
- **Estrutura atual de páginas/componentes:** `index.astro`, `artistas.astro`, `programacao.astro`, `sobre.astro`, `Layout.astro`, `Header.astro`, `Footer.astro`, `Button.astro`.
- **Acervo Histórico Real (Ouro do Projeto):** `frontend/public/media/{2017,2018,2019,2020}` contém **67 arquivos reais (74,69 MB)**:
  - **2017 (1ª Edição):** 16 fotos JPG (`13,42 MB`).
  - **2018 (2ª Edição):** 3 fotos JPG + 2 vídeos MP4 + 2 thumbnails `_thumb.jpg` (`7,53 MB`). Registros de *Bboys 1vs1 Campeões 2018* (`@joaoelmir`) e *Batalhas Kids 2018* (`#BboyDenTricks`).
  - **2019 (3ª Edição):** 3 fotos JPG + 12 vídeos MP4 + 8 thumbnails `_thumb.jpg` (`39,69 MB`). Registros de *Cypher*, *Batalhas 2vs2*, *Nordeste ECOB*, participações de Ouro Branco-AL, Inhapi-AL e Aracaju-SE (`@mestrevh`, `@bboybeat_eletro_break_crew`, `@bboyjuniorgs_official`, `@luis_break_foster`, `@clifmoura`, etc.).
  - **2020 (4ª Edição):** 21 fotos JPG/JPEG (`14,04 MB`).
  - **Telemetria dos 14 vídeos MP4:** Todos estão bem abaixo do limite de 25 MiB por arquivo do Cloudflare Workers Static Assets (maior vídeo: `5,88 MB` — `2019/ig_Byp_W6EBn_O_video.mp4`; menor: `1,59 MB`).
  - **Catálogo existente:** `frontend/src/data/edicoes.ts` cataloga 57 itens (43 fotos + 14 vídeos), enquanto 10 arquivos `_thumb.jpg` em disco ainda não estavam vinculados aos seus vídeos e 4 vídeos de carrossel (`ig_ByjcNzWh9oK_01/02`, `ig_ByjXDA2hwo0_01/02`) não têm poster gerado.

### 1.2 Problemas Críticos Identificados na Auditoria
1. **Build de produção quebrado (`npm run build` falha):** `astro@7.2.4` requer `vite@^8.0.13`, mas `frontend/package.json` fixa `"overrides": { "vite": "^7.3.1" }`, provocando erro de SSR input (`rollupOptions.input should not be an html file when building for SSR`).
2. **Desalinhamento Astro SSG × Cloudflare:** `astro.config.mjs` usa `output: 'static'` sem adapter, mas `wrangler.jsonc` mantém `"main": "@astrojs/cloudflare/entrypoints/server"` e `kv_namespaces: SESSION`, enquanto `package.json` mantém `@astrojs/cloudflare`.
3. **Desconexão completa de identidade e conteúdo:** Todas as 4 páginas consomem `frontend/src/data/mock.ts` com conteúdo inventado ("15ª Edição • 15 a 17 de Julho", "João das Neves / Forró Pé de Serra", "Trio Nordestino", imagens externas do Unsplash). Nenhuma página consome `edicoes.ts` nem os 67 arquivos reais. Mesmo algumas descrições em `edicoes.ts` mencionam "apresentações folclóricas" sem refletir a cena real de Hip Hop, Breaking e Free Step.
4. **Visual genérico SaaS e falhas de HTML/UX/A11y:**
   - Paleta azul/indigo SaaS (`#3b82f6` / `#0f172a`).
   - Fontes `Inter` e `Outfit` declaradas no `global.css`, porém nunca carregadas.
   - HTML inválido: `<a href="/programacao"><Button>...</Button></a>` (`<button>` dentro de `<a>`).
   - Botões mortos ("Garantir Ingresso", "Comprar Ingressos") sem ação real.
   - Links quebrados (404) para `/termos` e `/privacidade` e links `#` nas redes sociais do Footer.
   - `style="animation-delay"` inline em `index.astro` (violando regra do Tailwind).
   - Animações com `opacity-0` sem fallback `@media (prefers-reduced-motion: reduce)`.
   - Ausência de `site`, `@astrojs/sitemap`, OpenGraph, JSON-LD e `404.astro`.
5. **Performance mobile & mídia:** 74,69 MB em `public/media/` servidos sem otimização AVIF/WebP para fotos e sem posters/facade para os 14 MP4.
6. **TDD frágil:** Sem `@testing-library/dom` nem `happy-dom`; testes atuais verificam substrings (`.toContain()`) e classes Tailwind via regex.
7. **Governança fragmentada:** `GEMINI.md` (raiz) e `.gemini/GEMINI.md` dessincronizados; `.gemini/rules/tailwind-responsive-rules.md` citando `tailwind.config.mjs` (Tailwind v3); planos legados `plan-01`..`plan-06` sem rastreabilidade de specs.

---

## 2. Referências Técnicas Astro + Tailwind v4 + Cloudflare (Pesquisa Agente 1)

### 2.1 Repositórios de Referência no GitHub
| Repositório | Destaque Arquitetural Aplicável ao ECOB |
| --- | --- |
| `arthelokyo/astrowind` (~6.2k⭐) | Organização por seções reutilizáveis (`src/sections/`), SEO estruturado e tokens de layout limpos. |
| `surjithctly/astroship` (~2k⭐) | Simplicidade de componentes UI polimórficos e landing page orientada a conversão sem bloat JS. |
| `midudev/la-velada-web-oficial` (~1.8k⭐) | Referência direta para **evento presencial com batalhas/confrontos**, contagem/status, mapa e impacto visual em Astro. |
| `mearashadowfax/ScrewFast` (~1.5k⭐) | Acessibilidade, tipografia limpa e performance Lighthouse máxima em SSG. |
| `zeon-studio/astroplate` (~1.2k⭐) | Padrão moderno **Tailwind CSS v4** (`@theme` em CSS) + path aliases `@/*` no `tsconfig.json`. |
| `midudev/esland-web` (~410⭐) | **Bento Grid** editorial + navegação por **edições históricas** de anos anteriores. |
| `petrovicz/astro-photoswipe` | Galeria com `astro:assets`, `getImage()`, PhotoSwipe v5 e integração limpa com `ClientRouter`. |
| `rockem/astro-photography-portfolio` & `kydecker/astro-photo-grid` | Grades responsivas de fotografia com preservação de proporção e zero CLS. |

### 2.2 Padrões Técnicos Adotados
- **Arquitetura de Pastas (`frontend/src/`):**
  - `sections/`: dobras compostas da landing page e páginas temáticas.
  - `components/{ui,layout,media}/`: primitivas reutilizáveis (`Button`, `Badge`, `SectionWrapper`, `TickerMarquee`, `Header`, `BottomNav`, `Footer`, `SeoHead`, `VideoFacade`, `MediaLightbox`).
  - `content.config.ts` + `content/`: Astro **Content Layer API** validada com Zod (`astro/zod`).
  - `data/`: configurações estáticas (navegação, metadados do site, FAQ, mapa/acesso).
  - `lib/`: TypeScript vanilla modular para interatividade progressiva (filtros de galeria, drawer, lightbox, Web Share API — zero React/Vue).
  - `test/render-astro.ts`: helper centralizado usando `experimental_AstroContainer` + `happy-dom` + `@testing-library/dom`.
- **Astro 7 Fonts API:** Self-hosting declarativo das fontes no `astro.config.mjs` (CLS ≈ 0, sem dependência de Google Fonts runtime bloqueando pintura em 4G).
- **ClientRouter (`astro:transitions`):** Navegação fluida entre páginas com listeners vinculados a `astro:page-load` e limpeza em `astro:before-swap` para evitar vazamento de eventos/memória.
- **Cloudflare Workers Static Assets (SSG puro):** Deploy direto de `./dist` com `html_handling: "auto-trailing-slash"`, `not_found_handling: "404-page"`, `public/_headers` (cache imutável `max-age=31536000, immutable` para `/_astro/*` e headers de segurança).

---

## 3. Referências Culturais, Visuais & UX Mobile-First (Pesquisa Agente 2)

### 3.1 Benchmarks de Cultura Hip Hop, Breaking, Free Step & Eventos Nordestinos
| Referência | O que absorvemos para o ECOB |
| --- | --- |
| **Red Bull BC One** | Tipografia condensada de alto impacto, foco visceral na performance corporal dos B-Boys/B-Girls, contraste forte e energia de arena. |
| **The Legits Blast / Outbreak Europe (+ and8.dance)** | Clareza absoluta de categorias (1v1, 2v2, Kids, Cyphers), regras acessíveis e histórico de campeões. |
| **Summer Dance Forever** | Convivência harmônica de múltiplos estilos urbanos (Breaking + Free Step), **Winners/Living Archive** e **Código da Roda (House Rules)**. |
| **AFROPUNK (Global & Bahia)** | Intersecção orgânica entre **raiz nordestina** e **contracultura urbana global**, sem estereótipos folcloristas. |
| **Festival Rec-Beat (Recife)** | Posicionamento como patrimônio cultural gratuito de rua, comunicação popular e direta. |
| **Coquetel Molotov & MADA** | Identidade visual nordestina contemporânea com estética editorial/cartaz (lambe-lambe) e brutalismo controlado. |
| **Feira Preta Festival** | Valorização comunitária, protagonismo jovem e narrativa de impacto territorial. |
| **Museu da Cultura Hip Hop RS / Família de Rua (Duelo de MCs) / CNDD Breaking Brasil** | Tratamento do acervo como **memória viva e documento cultural** com créditos reais a artistas, videomakers e crews. |

### 3.2 Direção de Arte: *"Sertão Encontra a Rua"*
> **Conceito:** *"Sol de barro, piso de rua, batida no sertão."*  
> Contraste orgânico entre o **asfalto/noite da cypher (75% superfícies escuras quentes)** e o **papel lambe-lambe/xilogravura de cartaz de rua (25% superfícies claras)** — fugindo totalmente do dark mode azulado genérico de SaaS.

#### Paleta HSL Oficial (WCAG AA / AAA)
| Token Semântico | Nome Editorial | Hex | HSL | Uso Principal |
| --- | --- | --- | --- | --- |
| `--color-asfalto` | Asfalto | `#0F0E0C` | `hsl(40 11% 5%)` | Fundo principal (canvas escuro quente) |
| `--color-pedra` | Pedra | `#1A1815` | `hsl(36 11% 9%)` | Superfície elevada / cards / header |
| `--color-grafite` | Grafite | `#2A2620` | `hsl(36 13% 15%)` | Bordas zine `1px`, divisores, superfícies secundárias |
| `--color-algodao` | Algodão Cru | `#F5F1E8` | `hsl(42 41% 94%)` | Texto principal sobre escuro (contraste >15:1 AAA) |
| `--color-poeira` | Poeira Clara | `#BDB4A4` | `hsl(38 16% 69%)` | Texto secundário e metadados sobre escuro (contraste >8:1 AAA) |
| `--color-ouro` | Ouro do Sertão | `#F5B82E` | `hsl(42 91% 57%)` | Acento primário, CTAs, destaque da marca ECOB (Ouro Branco) |
| `--color-terracota` | Terracota Alagoana | `#F06A3A` | `hsl(16 86% 58%)` | Acento secundário, badges de batalha, energia/fogo |
| `--color-mandacaru` | Mandacaru Neon | `#A3E635` | `hsl(83 78% 55%)` | Micro-acento (uso ≤ 5%): status ao vivo/inscrições, indicadores |
| `--color-lambe` | Papel Lambe-Lambe | `#F3ECE0` | `hsl(38 42% 91%)` | Fundo claro editorial (25% do ritmo visual da página) |
| `--color-tinta` | Tinta Preta | `#12110F` | `hsl(40 10% 6%)` | Texto principal sobre Papel Lambe-Lambe (contraste >15:1 AAA) |
| `--color-barro-escuro` | Barro Queimado | `#B83B14` | `hsl(14 80% 40%)` | Acento de alto contraste (AA+) sobre Papel Lambe-Lambe |

#### Tipografia & Grafismos Zero-Bloat
- **Display:** `Big Shoulders Display` (`800`, `900`) — traço condensado que evoca simultaneamente xilogravura de cordel e pôster de batalha de breaking.
- **Corpo:** `Plus Jakarta Sans` (`400`, `500`, `700`) — legibilidade impecável em telas móveis pequenas.
- **Metadados / Tags / Horários:** `JetBrains Mono` (`500`, `700`) — precisão de cronograma, anos (`2017–2020`), formatos (`1V1`, `2V2`, `KIDS`).
- **Grafismos:** Textura de grão via SVG inline ultra-leve (`opacity: 0.04`), bordas editoriais `1px` estilo zine/cartaz, marquee CSS puro (pausado/estático em `prefers-reduced-motion`).

### 3.3 Arquitetura de Informação & UX Mobile-First (4G Sertão)
- **Mapa de Rotas Consolidado:**
  - `/` — Home vitrine de alto impacto (8 dobras).
  - `/acervo` e `/acervo/[year]` (`2017`, `2018`, `2019`, `2020`) — Arquivo Vivo interativo.
  - `/batalhas` — Modalidades (Breaking 1v1, 2v2, Kids, Free Step, Cyphers), Código da Roda e Regras.
  - `/programacao` — Cronograma (com máquina de estados honesta), Lineup/Convidados, Como Chegar em Ouro Branco-AL e FAQ nativo (`<details>`).
  - `/sobre` — História desde 2017, Manifesto, Impacto Social, Realização e Apoio.
  - `/404` — Página 404 personalizada no mesmo sistema visual.
  - *Compatibilidade de rota legada:* `/artistas` será redirecionada (ou descontinuada com redirect estático `_redirects` para `/batalhas`) para evitar links quebrados sem manter página duplicada com dados falsos.
- **Ergonomia Mobile:**
  - Bottom Bar fixa na zona do polegar (`md:hidden`) com 4 destinos (`Início`, `Batalhas`, `Acervo`, `Info`), alvos táteis `>= 48px` e respeito a `env(safe-area-inset-bottom)`.
  - Filtros horizontais roláveis com `snap-x snap-mandatory`.
  - Enquadramento seguro (`object-cover object-top` ou focal point) para não cortar cabeças nem movimentos de footwork.
  - Lightbox vertical-friendly com liberação ativa de `<video>` ao fechar (previne travamento de RAM em dispositivos Android de entrada).
  - Compartilhamento nativo via **Web Share API** (`navigator.share`) com fallback para `navigator.clipboard.writeText` + toast acessível (`role="status"`).

---

## 4. Decisões Arquiteturais (ADRs)

### ADR-01: SSG Puro no Cloudflare Workers Static Assets (sem SSR / sem KV)
- **Contexto:** O ECOB é um portal cultural, vitrine de evento e arquivo histórico estático. O `wrangler.jsonc` atual tenta bootar um worker SSR (`@astrojs/cloudflare/entrypoints/server`) com binding `SESSION` KV, conflitando com `output: 'static'` e quebrando o build com `vite` travado na v7.
- **Decisão:** Remover `@astrojs/cloudflare`, `main`, `SESSION` KV e `overrides.vite`. Usar Astro `7.2.4` com Vite 8 nativo gerando `./dist` estático servido diretamente pelo **Cloudflare Workers Static Assets** (`assets.directory: "./dist"`, `not_found_handling: "404-page"`).
- **Consequência:** Zero cold start, custo zero de compute SSR, build limpo, TTFB mínimo em redes 4G do interior de Alagoas.

### ADR-02: Pipeline de Mídia Híbrido (`src/assets/media` para Fotos + `public/media` com `VideoFacade` para MP4)
- **Contexto:** 67 arquivos totalizam 74,69 MB em `public/media/`. Fotos JPG brutas pesam ~29 MB; os 14 MP4 pesam ~45 MB, sendo o maior de `5,88 MB` (muito abaixo do teto de 25 MiB do Cloudflare Workers Static Assets).
- **Decisão:**
  1. Migrar as **43 fotos de galeria + 10 thumbnails existentes + 4 novos posters** para `frontend/src/assets/media/{2017..2020}/` para geração build-time de **AVIF + WebP responsivos** via `<Picture />` (`astro:assets`).
  2. Manter os **14 vídeos MP4** em `frontend/public/media/{2017..2020}/` otimizados com `-movflags +faststart`, **sempre** atrás do componente `VideoFacade.astro` (renderiza poster WebP leve + botão Play; o MP4 nunca é baixado no carregamento inicial da página).
- **Consequência:** Redução drástica do payload inicial em mobile (LCP rápido) mantendo 100% do acervo reproduzível sem custo imediato de storage externo (R2 fica como evolução futura caso vídeos > 25 MiB sejam adicionados).

### ADR-03: Identidade Visual "Sertão Encontra a Rua" e Ritmo 75/25
- **Contexto:** O visual anterior (azul/indigo SaaS) desconectava completamente o site da cultura Hip Hop/Breaking/Free Step e do Sertão Alagoano.
- **Decisão:** Adotar tokens HSL semânticos no `@theme` do Tailwind v4 com 75% de superfícies escuras quentes (`asfalto`/`pedra`) e 25% de seções em `lambe` (Papel Lambe-Lambe) + tipografia `Big Shoulders Display` + `Plus Jakarta Sans` + `JetBrains Mono` via Astro 7 Fonts API.
- **Consequência:** Identidade memorável, contraste garantido WCAG AA/AAA e zero layout shift de fontes.

### ADR-04: Erradicação de Dados Fictícios (`mock.ts`) e Estados Honestos do Evento
- **Contexto:** `mock.ts` exibia atrações inventadas ("Forró Pé de Serra", "15ª Edição") e botões de ingresso inoperantes, ferindo a credibilidade da comunidade cultural.
- **Decisão:** Excluir `mock.ts` integralmente. Introduzir um contrato tipado `EventStatus` com dois estados explícitos e honestos:
  - `acervo_preparacao`: *"Acervo Vivo 2017–2020 • Próxima Edição em Preparação"* (estado padrão até confirmação oficial de nova data).
  - `edicao_anunciada`: ativa automaticamente contagem, data oficial, programação confirmada e link real de inscrição sem precisar refatorar componentes.
- **Consequência:** Site 100% verdadeiro desde o Dia 1 e pronto para virar chave em segundos quando a próxima edição for lançada.

### ADR-05: Zero Frameworks de UI Pesados (Vanilla TS + `<dialog>` Nativo)
- **Contexto:** As interações necessárias (drawer mobile, filtros de acervo sincronizados com URL, lightbox foto/vídeo, accordion FAQ `<details>`, Web Share API) são pontuais e bem delimitadas.
- **Decisão:** Não adicionar React, Vue ou Svelte. Usar HTML nativo (`<dialog>`, `<details>`), módulos TypeScript puros em `src/lib/` (100% testáveis unitariamente no Vitest com `happy-dom`) e, opcionalmente, PhotoSwipe v5 apenas se necessário para pinça-zoom em fotos — priorizando `<dialog>` unificado leve e acessível para foto e vídeo.
- **Consequência:** Bundle JS de cliente mínimo (< 15 KB gzip), hidratação instantânea em smartphones de entrada e testes unitários determinísticos.

### ADR-06: Infraestrutura Real de Testes (`AstroContainer` + `happy-dom` + `@testing-library/dom`)
- **Contexto:** Os testes atuais usam regex e `.toContain()` sobre HTML cru em ambiente `node`, acoplando testes a classes CSS.
- **Decisão:** Instalar `happy-dom` e `@testing-library/dom` e disponibilizar o utilitário `renderAstro(Component, options)` em `frontend/src/test/render-astro.ts` para executar asserções semânticas reais (`getByRole`, `getByLabelText`, `getByAltText`, `getByText`).
- **Consequência:** Testes resistentes a refatorações visuais e validação real de acessibilidade (ARIA, landmarks, semântica HTML).

### ADR-07: Spec-Driven Development (SDD) como Fonte Única da Verdade (SSOT)
- **Contexto:** Planos anteriores (`plan-01`..`plan-06`) eram genéricos e permitiram deriva de conteúdo (`mock.ts`) e regressões silenciosas (`npm run build` quebrado).
- **Decisão:** Toda funcionalidade nasce primeiro como Spec numerada em `.gemini/docs/spec/` seguindo `spec-model.md`. Regras (`R*`), User Stories (`E*`) e Invariantes (`I*`) alimentam diretamente o ciclo TDD (Red -> Green -> Refactor) e o gate de `npm run test` + `npm run build` antes de qualquer PR para `develop`.
- **Consequência:** Escopo blindado ("Fora do escopo" explícito), rastreabilidade total de requisitos até os testes e entregas previsíveis em ondas.
