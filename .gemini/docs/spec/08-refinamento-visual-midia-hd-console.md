# SPEC: Refinamento Visual Editorial, Qualidade Real de Imagens HD & Correção de Console/Runtime v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `08-refinamento-visual-midia-hd-console.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 4 (Refinamento Visual, Qualidade de Mídia & Polimento — Crítica)` |
| **Dependências** | `SPEC 01` a `SPEC 07` |
| **Branch sugerida** | `feature/spec-08-refinamento-visual-midia` |
| **Arquivos-alvo** | `frontend/astro.config.mjs`, `frontend/scripts/fix-exif-orientation.mjs`, `frontend/src/assets/media/2020/*.jpg`, `frontend/src/lib/image-presets.ts`, `frontend/src/content/editions/*.json`, `frontend/src/content/modalities/*.json`, `frontend/src/components/layout/Header.astro`, `frontend/src/components/media/ArchiveGrid.astro`, `frontend/src/components/media/VideoFacade.astro`, `frontend/src/components/media/MediaLightbox.astro`, `frontend/src/sections/*.astro`, `frontend/src/pages/index.astro`, `frontend/src/pages/batalhas.astro`, `frontend/src/pages/programacao.astro`, `frontend/src/pages/sobre.astro`, `frontend/src/pages/acervo/*.astro`, `frontend/src/styles/global.css`, `frontend/src/**/__tests__/*.spec.ts` |

## Objetivo: Eliminar o erro de console no dev server, corrigir definitivamente a baixa qualidade/rotação/enquadramento das imagens e elevar radicalmente a direção visual e editorial de todas as páginas (saindo do aspecto genérico de "caixinhas/documentação" para um portal autoral, fotográfico e vibrante de Hip Hop, Breaking e Free Step Mobile-First).

## Diagnóstico Auditado (Causas-Raiz Comprovadas)
1. **8 fotos de 2020 rotacionadas 90° deitadas (EXIF `orientation=6`):**
   - `local_20200104_212806.jpg`, `212814.jpg`, `212815.jpg`, `local_20200105_092804.jpg`, `092827.jpg`, `092829.jpg`, `092838.jpg`, `092840.jpg` têm pixels brutos `4032x2268` com tag EXIF `orientation=6`, causando exibição deitada ou distorção de proporção.
2. **Capas de Modalidades e Edições usando thumbnails minúsculos (29–63 KB):**
   - `breaking-1vs1` (`ig_Bxi5k4Uhbch_thumb.jpg`, `720x406`, `29 KB`), `batalha-kids` (`ig_B0eZHB0hN1U_thumb.jpg`, `720x406`, `36 KB`), `cyphers` (`ig_Byp_W6EBn_O_thumb.jpg`, `720x406`, `41 KB`) e `2017` (`ig_BswiTSbBgsZ.jpg`, `720x439`, `63 KB`) foram esticados em cards grandes/banners apesar de haver 20+ fotos reais em `4032x2268`, `2799x2268` e `2268x2778`.
3. **Compressão agressiva + `widths` baixos para telas Retina (DPR 2x–3x):**
   - Nenhum `<Picture />` passa `quality`; o padrão AVIF do Sharp derrubou o Hero de `1328 KB` para `13 KB` (borrado/aquarela) e posters para `4–6 KB`.
   - `ArchiveGrid` (`widths={[240, 420, 640]}`), `sobre.astro` e `ArchivePreviewSection` (`widths={[360, 640]}`) geram upscaling borrado em smartphones 3x (`390×3 = 1170px`) e notebooks Retina 2x.
4. **Proporção retrato `aspect-[4/5]` + `object-top` forçada sobre fotos paisagem `16:9`:**
   - Recorta 60% da largura de cenas `16:9` (zoom ~2.2× que destrói nitidez) e `object-top` exibe teto/parede da quadra cortando dançarinos e footwork.
5. **Overlays escuros duplos tampando e "sujando" as fotos:**
   - Hero empilha `bg-asfalto/70` + `from-asfalto via-asfalto/75 to-asfalto/55` (~90% preto opaco sobre a foto).
   - Cards de galeria colocam gradiente escuro + 2 badges + título + play sobre a imagem, sufocando a fotografia.
6. **Erro real de console em dev + prefetch excessivo + HTML inflado em `/acervo`:**
   - Erro no Firefox/browser: `O carregamento de módulo de "/@id/astro/runtime/client/dev-toolbar/entrypoint.js" foi bloqueado devido a um tipo MIME não permitido ("")` (bug conhecido Astro 7.2.4 + Vite 8.4.5).
   - `ClientRouter` dispara 7+ prefetches automáticos simultâneos no console/4G.
   - `/acervo` gerou ~3.296 linhas de HTML por excesso de `<source>` redundantes e atributos duplicados nos 57 itens.
7. **Estética genérica de "dashboard/caixinhas" e excesso de texto:**
   - Todas as páginas repetem o mesmo esqueleto burocrático (`Badge` -> `H1` -> textão -> 4 cards KPI -> faixa bege `#F3ECE0` chapada com caixinhas).
   - Item ativo do Header (`border-ouro/40 bg-pedra`) parece botão de formulário antigo e a marca textual ignora o brasão real **ENCONTRO CULTURAL OB** (`ig_ByfY-owB9oY.jpg`) existente no acervo.

## Entidades
- ImageQualityPreset { name: 'hero' | 'cover' | 'bento' | 'card' | 'lightbox'!, formats: ('webp' | 'avif')[]!, quality: number! (>= 84 e <= 92), widths: number[]!, sizes: string! }
- OrientationProfile { orientation: 'landscape' | 'portrait' | 'square'!, aspectClass: string!, objectPositionClass: 'object-center' | 'object-top'! }
- VisualAuditReport { consoleErrors: number! (=== 0), exifRotatedCount: number! (=== 0), lowResCoverCount: number! (=== 0), mobileOverflowPx: number! (=== 0) }

## Pré-condições
PC1: `SPEC 01` a `SPEC 07` concluídas e mescladas em `develop` (122/122 testes verdes e 10 páginas gerando build estático).
PC2: O usuário validou o site localmente no navegador (`http://localhost:4321`) e reportou insatisfação com o acabamento visual geral, baixa nitidez das imagens e o erro de módulo MIME da dev-toolbar no console.

## Regras
R1: **Correção Definitiva de Orientação EXIF (Zero Foto Deitada):**
  - Executar script reproduzível (`frontend/scripts/fix-exif-orientation.mjs`) com Sharp `.rotate()` nas 8 fotos de 2020 com `orientation !== 1`, gravando a orientação correta nos pixels físicos com qualidade JPEG `92` (`mozjpeg: true`) e EXIF normalizado para `1`.
  - Nenhum arquivo em `frontend/src/assets/media/` pode manter `metadata.orientation > 1`.

R2: **Curadoria HD de Capas (Proibido Thumbnail Minúsculo em Destaque):**
  - Substituir capas de baixa resolução nas coleções `editions` e `modalities` por fotografias reais em alta resolução (`width >= 1080` ou `height >= 1080`, selecionadas após inspeção visual real das fotos do acervo) — proibindo o uso de `*_thumb.jpg` de `29–41 KB` em Hero, Bento Grid ou capas de edição.
  - Preservar e destacar a arte real do brasão **Encontro Cultural OB** (`ig_ByfY-owB9oY.jpg` / emblema limpo) na identidade do site.

R3: **Presets de Imagem de Alta Nitidez (Sem Esmagamento AVIF nem Upscaling):**
  - Criar módulo central `frontend/src/lib/image-presets.ts` definindo presets obrigatórios para todos os `<Picture />` e `getImage()`:
    - `hero`: `formats={['webp']}` (ou `['avif', 'webp']` com `quality={88}`), `widths={[640, 1024, 1440, 1920, 2560]}`, `quality={88}`.
    - `cover` / `bento`: `formats={['webp']}`, `widths={[480, 768, 1080, 1440]}`, `quality={86}`.
    - `card` (`/acervo` e prévia Home): `formats={['webp']}`, `widths={[400, 720, 1080]}`, `quality={86}` (reduz também pela metade o número de `<source>` gerados no HTML de `/acervo` e elimina o borrão do AVIF agressivo sobre fotos já comprimidas!).
    - `lightbox`: `getImage({ format: 'webp', width: Math.min(image.width, 2048), quality: 90 })`.
  - Nunca gerar `widths` maiores que `image.width` (filtrar `widths.filter(w => w < image.width)` + `[image.width]` para evitar upscaling artificial!).

R4: **Enquadramento Real & Fotografia Limpa (Zero Véu Preto Sufocante):**
  - No `HeroSection.astro`: remover o duplo overlay (`bg-asfalto/70` + gradiente 75%) e usar um único gradiente direcional suave (`from-asfalto/92 via-asfalto/35 to-asfalto/10`) preservando nitidez, cores reais e rostos/movimentos visíveis.
  - No `ArchiveGrid.astro` e `ArchivePreviewSection.astro`: **separar mídia e metadados** — renderizar a fotografia limpa (100% sem gradiente escuro e sem texto por cima da foto; apenas um micro-selo discreto de ano/vídeo no canto) com título e edição em rodapé compacto abaixo da imagem.
  - Usar proporção coerente com a orientação natural (`aspect-[4/3]` para fotos paisagem/mistas ou `aspect-[4/5]` apenas em retratos) e `object-center` como padrão em fotos de quadra/grupo (evitando que `object-top` mostre teto e corte os dançarinos).

R5: **Zero Erro de Console & Prefetch Inteligente para 4G:**
  - Em `frontend/astro.config.mjs`: configurar `devToolbar: { enabled: false }` (elimina definitivamente o erro de MIME `""` de `/@id/astro/runtime/client/dev-toolbar/entrypoint.js` no dev server) e `prefetch: { prefetchAll: false, defaultStrategy: 'tap' }` (impede prefetch automático de 8 rotas desperdiçando banda 4G e poluindo o console).
  - Enxugar a estrutura HTML do `ArchiveGrid.astro` eliminando duplicação redundante de atributos `data-*` e `<source>` desnecessários, reduzindo significativamente o número de linhas de `/acervo`.

R6: **Salto de Direção de Arte & Redesign Editorial (Mobile-First + Desktop):**
  - **Header renovado:** substituir o item ativo "caixinha de formulário" (`border-ouro/40 bg-pedra`) por indicador editorial limpo (linha/barra inferior dourada ativa + tipografia mais firme) e adicionar emblema/selo visual autoral inspirado no brasão real do ECOB.
  - **Fim do molde burocrático de caixinhas/textões:**
    - Reduzir em 40%–50% os blocos de texto repetitivo nas 5 páginas (`/`, `/batalhas`, `/programacao`, `/sobre`, `/acervo`), substituindo descrições genéricas por chamadas curtas, diretas e autênticas.
    - Quebrar a monotonia de `rounded-xl border border-grafite bg-pedra` repetido em toda dobra: combinar fotografia edge-to-edge/full-bleed, linhas editoriais secas (fios horizontais/verticais estilo zine/pôster), composição assimétrica e ritmo visual real entre texto e foto.
    - Reformular as seções claras (**Papel Lambe-Lambe** — ex: Manifesto em `/sobre` e Cronograma na Home) para ter presença gráfica real de pôster/cartaz de rua (header editorial com filetes grossos `border-t-2 border-tinta`, layout em 2 colunas com fotografia integrada no desktop e empilhamento limpo no mobile), nunca uma faixa bege vazia e lavada.
    - Garantir excelência tanto em **Mobile (`360px–430px`)** (prioridade máxima: thumb-zone, alvos `>= 48px`, zero overflow) quanto em **Desktop (`1280px–1440px`)** (sem esticar caixas vazias nem criar desproporção tipográfica).

- **R6b — Programação Enxuta (Decisão Explícita do Organizador):**
  - Tanto na seção de Programação da Home (`ScheduleHighlightSection.astro`) quanto na página `/programacao` (`programacao.astro`), enquanto o evento estiver em preparação (`acervo_preparacao`), **remover** toda grade de horários "de referência", listas de blocos/slots, destaques repetidos e blocos extensos.
  - Exibir **apenas uma frase limpa e direta** informando que em breve haverá mais informações (ex: *"Mais informações sobre a programação da próxima edição em breve."*), mantendo o layout minimalista, respirável e Mobile-First (com no máximo um botão discreto para explorar o Arquivo Vivo `/acervo`).

- **R6c — Estética 100% Dark Street (Decisão Explícita do Organizador):**
  - Eliminar TODAS as seções claras bege (`surface="lambe"` / `bg-lambe`) das páginas públicas (`/`, `/batalhas`, `/programacao`, `/sobre`, `/acervo`, `/acervo/[year]`).
  - Todo o portal opera em **100% Dark Street** de alto contraste, alternando superfícies escuras quentes (`asfalto #0F0E0C`, `pedra #1A1815`, superfícies elevadas com bordas secas `grafite #2A2620`) e acentos vibrantes (`ouro #F5B82E`, `terracota #F06A3A` e `mandacaru #A3E635` cirúrgico), com tipografia display impactante e fotografia real nítida como protagonista.

R7: **Gate Visual Obrigatório Antes de Concluir:**
  - Além de `npm run test` e `npm run build`, verificar o site rodando em servidor local (`astro dev` / `astro preview`) confirmando **0 erros no console** (MIME/JS/404), nitidez real das imagens, orientação correta das fotos de 2020 e layout verificado em mobile e desktop.

## Exemplo (User stories)
E1: Dado o desenvolvedor rodando `npm run dev` e abrindo `/`, `/acervo` e `/sobre` no Firefox/Chrome Quando inspeciona a aba Console Então há **0 erros de módulo/MIME** e **0 spam de prefetch** automático.
E2: Dado um visitante abrindo `/acervo/2020` no celular (390px, DPR 3x) Quando navega pelas fotos da 4ª Edição Então todas as 21 fotos aparecem **na orientação correta (em pé, zero foto deitada)**, **nítidas (WebP quality 86+ sem upscaling)** e **sem véu escuro tampando os rostos**.
E3: Dado um visitante acessando `/` e `/batalhas` Quando vê o Hero e os cards de Modalidades Então enxerga fotos reais em alta resolução (nunca thumbnails de 29 KB esticados) com composição editorial forte e leitura limpa em mobile e desktop.
E4: Dado um visitante abrindo `/sobre` Quando rola até o Manifesto em Papel Lambe-Lambe Então vê uma composição editorial vibrante com fotografia real e estrutura de pôster/zine — e não uma faixa bege vazia com caixinhas burocráticas.
E5: Dado um visitante abrindo `/programacao` ou a seção de Programação na Home Quando a página renderiza no estado atual Então vê uma seção limpa e objetiva exibindo apenas a frase informando que haverá mais informações em breve, sem grades fictícias ou blocos longos.

## Invariantes (o que nunca pode quebrar)
I1: `0` arquivos em `frontend/src/assets/media/` com EXIF `orientation > 1`.
I2: `0` thumbnails `< 900px` usados como capa de `editions` ou `modalities` ou imagem de `HeroSection`.
I3: Todo `<Picture />` em `frontend/src/` DEVE declarar `quality` explícito (`>= 84`) via `image-presets.ts` e NUNCA fazer upscale acima da largura natural da imagem.
I4: `astro.config.mjs` DEVE manter `devToolbar: { enabled: false }` e `prefetch: { prefetchAll: false, defaultStrategy: 'tap' }`.
I5: `0` erros no console do navegador em `/`, `/batalhas`, `/acervo`, `/acervo/2020`, `/programacao` e `/sobre`.
I6: Em `acervo_preparacao`, `/programacao` e a dobra de programação da Home NÃO devem exibir grade de horários simulados/típicos — apenas a frase objetiva informando que haverá mais informações em breve.
I7: NENHUMA página pública (`/`, `/batalhas`, `/programacao`, `/sobre`, `/acervo`, `/acervo/[year]`) pode renderizar seções com fundo bege claro (`bg-lambe` / `surface="lambe"`) — 100% Dark Street obrigatório.
I8: Todos os invariantes anteriores das Specs `01`–`07` que não forem explicitamente atualizados acima permanecem intactos (100% Mobile-First `>= 48px`, zero overflow horizontal, zero `<video>` no load inicial, zero `mock.ts`/dados fictícios, 1 `<h1>` por página).

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1, I1):** Teste em `frontend/src/data/__tests__/media-integrity.spec.ts` usando `sharp(file).metadata()` validando que **100% das imagens em `src/assets/media/` têm `orientation === 1` ou `undefined`** (zero foto deitada).
- [x] **T2 (Ref: R2, I2):** Teste em `frontend/src/data/__tests__/media-integrity.spec.ts` validando que todas as `coverImage` de `editions` e `modalities` (e a imagem do Hero) possuem lado maior `>= 1080px` e não referenciam `*_thumb.jpg`.
- [x] **T3 (Ref: R3, I3):** Teste em `frontend/src/lib/__tests__/image-presets.spec.ts` validando presets (`quality >= 84`), filtragem anti-upscale (`getResponsiveWidths(naturalWidth, preset)` nunca excede `naturalWidth`) e auditoria estática confirmando que todos os `<Picture />` do projeto especificam `quality`.
- [x] **T4 (Ref: R5, I4):** Teste em `frontend/src/test/infra.spec.ts` validando `devToolbar: { enabled: false }` e `prefetch` com `defaultStrategy: 'tap'` em `astro.config.mjs`.
- [x] **T5 (Ref: R4, R6, R6b, R6c, E2, E3, E4, E5, I6, I7):** Atualização dos testes de `HeroSection`, `ScheduleHighlightSection`, `ArchiveGrid`, `Header`, `index`, `batalhas`, `programacao`, `sobre` e `acervo` validando fotografia limpa (sem duplo overlay escuro no Hero, metadados separados no `ArchiveGrid`, indicador ativo limpo no Header), estética 100% Dark Street (zero `bg-lambe`), programação reduzida apenas à frase "mais informações em breve" (sem grade de horários simulados) e acessibilidade intacta.
- [x] **T6 (Ref: R7, I5):** Smoke test real no servidor (`astro preview` / `astro dev`) verificando status HTTP 200 em todas as rotas, zero MIME error e inspeção visual da qualidade das fotos e layout mobile/desktop.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde — 37 arquivos / 130 testes) e `cd frontend && npm run build` (0 erros — 10 páginas estáticas + `sitemap-index.xml`).

## Fora do escopo
- Regravar ou gerar fotos artificiais com IA para substituir o acervo histórico real de 2017–2020 (as fotos reais têm valor documental; o objetivo é corrigir orientação, escolha de capas HD, enquadramento, qualidade de encoding e apresentação visual).
- Alterar a stack base (continua Astro 7 SSG + Tailwind CSS v4 + TypeScript + Cloudflare Workers Static Assets).
- Inventar dados da próxima edição (mantém `acervo_preparacao` até anúncio oficial).
- Qualquer operação na branch `main`.
