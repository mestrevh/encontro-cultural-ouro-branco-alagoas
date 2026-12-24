# SPEC: Auditoria Multiagente — Performance 4G, Acessibilidade WCAG, SEO & Higiene SDD v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `12-auditoria-multiagente-ux-a11y-4g-conformidade.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 5 (Auditoria Multiagente, Performance 4G, WCAG & Polimento — Crítica)` |
| **Dependências** | `SPEC 01` a `SPEC 11` |
| **Branch sugerida** | `feature/spec-09-10-11-carrossel-historia-modalidades` |
| **Arquivos-alvo** | `frontend/astro.config.mjs`, `frontend/public/{robots.txt,_headers,favicon.svg}`, `frontend/src/styles/global.css`, `frontend/src/lib/{media-constants,media-catalog,archive-filter,image-presets,media-lightbox,mobile-drawer,hero-carousel,web-share}.ts`, `frontend/src/layouts/BaseLayout.astro`, `frontend/src/components/layout/{SeoHead,Header,Footer}.astro`, `frontend/src/components/ui/{SectionWrapper,Button}.astro`, `frontend/src/components/media/{ArchiveFilters,ArchiveGrid,VideoFacade,MediaLightbox,HistoryTimeline}.astro`, `frontend/src/sections/{HeroSection,ManifestoSection,ModalitiesBentoSection,ArchivePreviewSection,PracticalInfoSection,ScheduleHighlightSection}.astro`, `frontend/src/pages/{index,404,modalidades,programacao,sobre}.astro`, `frontend/src/pages/acervo/{index,[year]}.astro`, `frontend/src/data/schedule.ts`, `frontend/src/**/*.spec.ts` |

## Objetivo: Corrigir todos os gargalos reais comprovados na auditoria multiagente de 4 frentes sobre as Specs `01`–`11` — reduzindo o JS cliente de `/acervo` em ~96% (89 KB → ~3 KB) e o CSS render-blocking em ~74% brotli, corrigindo SEO/OG/robots/trailing-slash/Schema.org, elevando WCAG 2.1 AA/AAA (Drawer dialog+focus-trap+`inert`, `<dl>` válido, Lightbox vídeo+live-region+deep-link, Hero `reduced-motion`), migrando `404.astro` para 100% Dark Street e removendo arquivos legados órfãos.

## Diagnóstico Comprovado (Auditoria de 4 Agentes Especialistas)
1. **Bundle cliente de `ArchiveFilters` com 89,09 KB:** `archive-filter.ts` importava `media-catalog.ts`, puxando `astro/zod` v4 + gerador JSON Schema + `new Function()` para o navegador em `/acervo` e `/acervo/[year]`.
2. **CSS render-blocking `BaseLayout.*.css` com 97,60 KB:** `@fontsource/*/{weight}.css` incluía subsets Cirílicos, Gregos e Vietnamitas, e o Vite embutia 12 fontes `.woff2`/`.woff` em Base64 no CSS crítico.
3. **SEO crítico na Home, Favicon, `robots.txt`, Trailing Slash & Schema.org:** Home `/` omitia `ogImage` (caindo em `/favicon.svg`, que ainda era o foguete padrão do Astro); `robots.txt` não existia; `sitemap-0.xml` emitia `/rota/` enquanto `canonical` e links usavam `/rota` (gerando 308 extra no Cloudflare); `SeoHead.astro` misturava propriedades de `Organization` (`areaServed`, `location`) em `CollectionPage`/`WebPage`/`AboutPage`.
4. **`404.astro` legado fora dos tokens Dark Street:** única página ainda usando `Layout.astro` legado (`wrapMain=false`, Skip Link em `<div>`), cores hardcoded `stone-*`/`amber-*` e sem `meta robots="noindex, nofollow"`.
5. **Fluxo quebrado `/modalidades` → `/acervo` & `ArchiveGrid` vazio:** chip `Free Step` ausente em `ArchiveFilters.astro`; links filtrados de `/modalidades` sem `#galeria-completa`; estado vazio `hidden flex-col` sem classe `flex`; `scroll-mt` insuficiente sob a barra sticky de `/acervo` (`138px`); deep-links `/#<id>` sem abrir o `MediaLightbox`; `/acervo/2017` e `/acervo/2020` exibindo chip `"Vídeos"` com 0 vídeos.
6. **Acessibilidade WCAG 2.1 AA/AAA:** Mobile Drawer sem `role="dialog"`, focus trap, `inert` no fundo nem scroll lock (e fresta de 10px acima da `BottomNav`); `<dl>` com HTML5 inválido em `ManifestoSection.astro` e `sobre.astro`; Lightbox sequestrando `ArrowLeft`/`ArrowRight` dentro de `<video controls>`, sem live region de navegação e com conflito `hidden inline-flex` no link do Instagram; toggle do Hero Carousel inoperante sob `prefers-reduced-motion: reduce`; `Badge` translúcido sobre foto com contraste < 4.5:1; dots do Hero `min-w-10` (< 48px); hover `scale` sem `motion-safe:`.
7. **Lixo legado & drift SDD:** `assets/{astro,background}.svg`, `data/{edicoes_manifest.json,edicoes.ts,edicoes.test.ts}`, `layouts/Layout.astro`, `SCHEDULE_REFERENCE_NOTE`, `README.md` citando 3 ondas / 57 registros / `/batalhas`, e `.gemini/rules/tailwind-responsive-rules.md` citando 25% `lambe`.

## Entidades
- MediaConstants { VALID_EDITION_YEARS: readonly [2017, 2018, 2019, 2020]!, GALLERY_TAGS: readonly string[]!, EDITION_STORY_STATUSES: readonly ['rascunho_base', 'historia_completa']! }
- SeoSchemaGraph { '@context': 'https://schema.org'!, '@type': string!, url: string!, contentLocation?: Place, publisher?: Organization }

## Pré-condições
PC1: Specs `01` a `11` concluídas na branch `feature/spec-09-10-11-carrossel-historia-modalidades` (40 arquivos / 153 testes verdes, build estático passando).

## Regras
R1: **Corte Cirúrgico de Performance 4G (JS, CSS & Mídia):**
  - Extrair `frontend/src/lib/media-constants.ts` (zero imports / zero Zod) e migrar `archive-filter.ts` para importar dele (re-exportando em `media-catalog.ts` para retrocompatibilidade), reduzindo o chunk de `ArchiveFilters` para `< 10 KB` raw.
  - Trocar os imports `@fontsource` em `frontend/src/styles/global.css` para subsets puros `latin-*.css` e configurar `vite.build.assetsInlineLimit` em `frontend/astro.config.mjs` para nunca embutir `.woff2`/`.woff`/`.ttf`/`.otf` em Base64 no CSS.
  - Em `ArchiveGrid.astro` e `VideoFacade.astro`, usar `fallbackFormat="webp"` nos `<Picture />` para eliminar `srcset` JPEG duplicado; adicionar `data-lightbox-srcset` (`1080w` + `2048w`) em `ArchiveGrid.astro` + `media-lightbox.ts`; ajustar `sizes` em `image-presets.ts`, `VideoFacade.astro`, `ArchivePreviewSection.astro` e `ModalitiesBentoSection.astro` aos tetos reais de `max-w-6xl`; usar `loading="eager" fetchpriority="high"` apenas no item `index === 0` de `modalidades.astro` e `HistoryTimeline.astro`, e ajustar `widths` do brasão em `sobre.astro`.
  - Adicionar `Cache-Control` para `/media/*` (`public, max-age=2592000, stale-while-revalidate=86400`) e `Strict-Transport-Security` em `frontend/public/_headers`.

R2: **SEO Completo, OG Image Real, Favicon ECOB, `robots.txt` & Trailing Slash Único:**
  - Configurar `build: { format: 'file' }` e `trailingSlash: 'never'` em `frontend/astro.config.mjs`, eliminando redirects `308` e alinhando `sitemap-0.xml`, `<link rel="canonical">`, `_redirects` e links internos.
  - Gerar `optimizedOg` JPEG (`<= 1200px`, `quality: 86`) a partir de `heroSlides[0].image` em `frontend/src/pages/index.astro` e passar `ogImage={optimizedOg.src}` ao `<BaseLayout>`.
  - Substituir `frontend/public/favicon.svg` pelo selo circular autoral **ECOB (OB)** em `asfalto`/`ouro` (removendo o foguete padrão do Astro).
  - Criar `frontend/public/robots.txt` permitindo crawling e declarando `Sitemap: https://encontroculturalob.com.br/sitemap-index.xml`.
  - Corrigir JSON-LD em `SeoHead.astro`: usar `Organization` (`url: siteBase`) como raiz padrão; quando `jsonLd` de página (`WebPage`/`CollectionPage`/`AboutPage`) for fornecido, emitir propriedades válidas de Schema.org (`url: canonicalUrl`, `contentLocation: defaultLocation`, `publisher` apontando para a `Organization`, sem vazar `areaServed`/`location` inválidos em `WebPage`); em `programacao.astro`, emitir `@type: 'Event'` quando `state === 'edicao_anunciada'`.

R3: **Migração de `404.astro` para 100% Dark Street & Remoção de Código Legado Morto:**
  - Migrar `frontend/src/pages/404.astro` para `<BaseLayout noindex={true} canonicalPath="/404">`, `SectionWrapper`, `Badge`, `Button` e tokens `@theme` (zero `stone-*`/`amber-*`, `main#conteudo-principal`).
  - Remover `frontend/src/layouts/Layout.astro`, `frontend/src/layouts/__tests__/Layout.spec.ts`, o prop temporário `wrapMain` de `BaseLayout.astro`, `frontend/src/assets/{astro,background}.svg`, `frontend/src/data/{edicoes_manifest.json,edicoes.ts,edicoes.test.ts}`, `SCHEDULE_REFERENCE_NOTE` e `referenceNote`.
  - Em `programacao.astro` e `ScheduleHighlightSection.astro`, filtrar `slots.filter((slot) => slot.confirmed)` no modo `edicao_anunciada`.

R4: **UX Mobile-First, Fluxos `/modalidades` → `/acervo` & Layout Preciso:**
  - Adicionar `{ value: 'free-step', label: 'Free Step' }` em `ArchiveFilters.astro` e atualizar links filtrados em `modalidades.astro` para incluir `#galeria-completa`.
  - Corrigir estado vazio de `ArchiveGrid.astro` + `archive-filter.ts` alternando `flex` junto de `hidden` (`[&:not([hidden])]:flex`).
  - Corrigir `scroll-mt-40` em `ArchiveGrid.astro`, `HistoryTimeline.astro` e `#galeria-completa` (`acervo/index.astro`), `scroll-mt-20` padrão em `SectionWrapper.astro` quando `id` for informado, e `scroll-padding-top: 5rem; scroll-padding-bottom: 5rem` (mobile) em `global.css`.
  - Em `acervo/[year].astro`: exibir `showTypeFilter={mediaCounts.videos > 0 && mediaCounts.photos > 0}` e `showTagFilter={mediaCounts.videos === 0}`, normalizar `pb-12 sm:pb-16`, e no `Footer.astro` usar `pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0` e `min-w-12` nos links.
  - Corrigir `ManifestoSection.astro` (`lg:divide-x`, zero borda dupla no mobile) e `VideoFacade.astro` (CTA compacto `"Assistir →"`).
  - Em `media-lightbox.ts`: abrir automaticamente o item correspondente quando `location.hash` apontar para um `[data-archive-item][id]` visível (mantendo `<video preload="metadata">` sem autoplay).

R5: **Acessibilidade WCAG 2.1 AA/AAA em Todos os Componentes Interativos:**
  - **Mobile Drawer (`Header.astro` + `mobile-drawer.ts`):** `role="dialog" aria-modal="true" aria-label="Menu de navegação"`, `bottom-0 pb-[calc(5rem+env(safe-area-inset-bottom))]`, foco inicial no botão fechar/primeiro link, focus trap `Tab`/`Shift+Tab`, `inert` em `<main>`, `<footer>` e `BottomNav` enquanto aberto, `body` `overflow-hidden`, remoção do hook morto `[data-mobile-menu-backdrop]` e `aria-hidden="true"` no `/` decorativo.
  - **HTML5 `<dl>` válido:** corrigir `ManifestoSection.astro` e `sobre.astro` para conter apenas `<dt>` e `<dd>` dentro de `dl > div`.
  - **MediaLightbox (`MediaLightbox.astro` + `media-lightbox.ts`):** não interceptar `ArrowLeft`/`ArrowRight` quando foco estiver em `video, audio, input, textarea, select`; adicionar live region `[data-lightbox-live]` sempre montada anunciando navegações; resolver conflito `hidden inline-flex` no link Instagram (alternando `inline-flex` no JS + `aria-hidden` no `↗` + `(abre em nova aba)`); mover toast para `bottom-20` sempre montado; tratar evento nativo `close` do `<dialog>` restaurando foco.
  - **Hero Carousel (`HeroSection.astro` + `hero-carousel.ts`):** inicializar `userPaused = Boolean(reducedMotionQuery?.matches)` permitindo opt-in manual no botão Pausar/Reproduzir; manter `aria-label` estável coerente com `aria-pressed`; manter `[data-carousel-status]` com `aria-live="polite"` escrevendo apenas em ação manual; dots com `min-w-12` (`48px`) e `role="group" aria-label="Selecionar foto do carrossel"`.
  - **Contraste & Motion-Safe:** scrim `bg-asfalto/85 backdrop-blur-xs` nos `<Badge>` sobre foto em `HeroSection.astro` e `ModalitiesBentoSection.astro`; prefixar `hover:scale-*` com `motion-safe:`; elevar contraste de borda em controles interativos (`border-poeira/40` / `border-poeira/35`); alinhar `Button size="sm"` para `min-h-12`; limpar timers pendentes e anunciar fallback `unsupported` em `web-share.ts` sem ocultar `role="status"` via `display: none`.

## Exemplo (User stories)
E1: Dado um visitante abrindo `/acervo` em 4G Quando baixa os scripts da página Então o bundle de `ArchiveFilters` pesa `< 10 KB` (sem Zod) e o CSS crítico carrega apenas subsets `latin` sem fontes Base64.
E2: Dado um visitante compartilhando `https://encontroculturalob.com.br/` no WhatsApp Quando o preview é gerado Então exibe uma foto real HD JPEG da 4ª Edição (nunca o foguete SVG do Astro).
E3: Dado um visitante em `/modalidades` tocando em *"Ver Free Step no acervo"* Quando `/acervo?tema=free-step#galeria-completa` abre Então rola direto para a galeria abaixo da barra sticky com o chip `"Free Step"` marcado como `aria-pressed="true"`.
E4: Dado um usuário de teclado abrindo o Menu Mobile em `360px` ou assistindo a um vídeo no Lightbox Quando pressiona `Tab` no Drawer ou `ArrowLeft`/`ArrowRight` no `<video>` Então o foco permanece preso dentro do Drawer (com fundo `inert`) e as setas controlam o vídeo sem fechá-lo.
E5: Dado um visitante caindo em uma rota inexistente `/xyz` Quando `/404` renderiza Então vê a identidade 100% Dark Street do ECOB, `meta robots="noindex, nofollow"` e Skip Link apontando para `<main id="conteudo-principal">`.

## Invariantes (o que nunca pode quebrar)
I1: `archive-filter.ts` NUNCA importa `media-catalog.ts` nem `astro/zod`; o chunk de `ArchiveFilters` em `dist/_astro/` permanece `< 10 KB`.
I2: `global.css` carrega estritamente subsets `latin-*.css` sem `cyrillic`/`greek`/`vietnamese` e `dist/_astro/BaseLayout.*.css` contém ZERO `data:font/` Base64.
I3: TODAS as 9 páginas públicas (incluindo `/`) emitem `og:image` HTTPS raster (`.jpeg`/`.jpg`/`.png`/`.webp`, nunca `.svg`); `public/robots.txt` existe com `Sitemap:`; `404.html` emite `noindex` e usa 100% tokens Dark Street.
I4: Zero links internos quebrados ou redirects 308 desnecessários entre `sitemap-0.xml`, `<link rel="canonical">` e rotas internas (`format: 'file'`, `trailingSlash: 'never'`).
I5: ZERO `bg-lambe`, ZERO `style=` inline, ZERO cores hex hardcoded em páginas/componentes ativos e ZERO `<video>` no HTML estático inicial.
I6: Todos os invariantes das Specs `01`–`11` permanecem 100% verdes em `npm run test` e `npm run build`.

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1, I1, I2):** Testes em `archive-filter.spec.ts` (guard anti-Zod + estado vazio `flex`), `design-tokens.spec.ts` (subsets `latin` exclusivos) e `infra.spec.ts` (`robots.txt`, `_headers` `/media/*` + HSTS, `astro.config.mjs` `format: 'file'` + `trailingSlash: 'never'` + `assetsInlineLimit`).
- [x] **T2 (Ref: R2, R3, I3, I4):** Testes em `index.spec.ts` (`og:image` raster absoluto + `<dl>` válido), `SeoHead.spec.ts` (Schema.org válido sem `areaServed` em `WebPage`), `404.spec.ts` (`noindex`, `main#conteudo-principal`, zero `stone-*`/`amber-*`) e remoção de `Layout.astro`/`edicoes.ts`.
- [x] **T3 (Ref: R4, R5):** Testes atualizados em `mobile-drawer.spec.ts` + `Header.spec.ts` (dialog + focus trap + `inert` + scroll lock), `media-lightbox.spec.ts` (`<video>` arrows + live region + focus trap `Tab` + `cancel`/`close` + `srcset` + hash auto-open), `hero-carousel.spec.ts` + `HeroSection.spec.ts` (`reducedMotion` opt-in + `min-w-12` + `role="group"`), `acervo/__tests__/{index,year}.spec.ts` (`free-step`, `2018`, filtros inteligentes, `scroll-mt-40`), `modalidades.spec.ts` (`#galeria-completa`) e `Footer.spec.ts`.
- [x] **Gate de Build & Medição Real:** `cd frontend && npm run test` (100% verde — 38 arquivos / 168 testes), `cd frontend && npm run build` (0 erros — `ArchiveFilters` 89,09 KB → inline ~3 KB, CSS 97,60 KB → 60,09 KB com `0` fontes Base64/cirílico/vietnamita, 10 páginas `format: 'file'`), e smoke test HTTP 200 em todas as rotas + HTTP 404 `noindex` no `astro preview`.

## Fora do escopo
- Remover `FaqAccordion.astro`, `faq.ts`, `guests.ts` ou `guests-filter.ts` (mantidos testados para eventual ativação futura de `edicao_anunciada`).
- Ativar CSP estrito que bloqueie scripts inline do Astro `ClientRouter` (avaliar separadamente em modo Report-Only na Cloudflare).
- Introduzir dependências npm externas de UI ou alterar a stack Astro 7 + Tailwind v4 + Vanilla TS.
