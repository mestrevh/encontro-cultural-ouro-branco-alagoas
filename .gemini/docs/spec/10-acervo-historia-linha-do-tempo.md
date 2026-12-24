# SPEC: Acervo como História Viva & Linha do Tempo (2017–2020 + Próxima Edição) v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `10-acervo-historia-linha-do-tempo.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 5 (Evolução Editorial & Experiência — Alta)` |
| **Dependências** | `SPEC 04`, `SPEC 06`, `SPEC 08`, `pesquisa-carrossel-e-referencias.md` |
| **Branch sugerida** | `feature/spec-09-10-11-carrossel-historia-modalidades` |
| **Arquivos-alvo** | `frontend/src/lib/media-catalog.ts`, `frontend/src/content/editions/*.json`, `frontend/src/data/history-timeline.ts`, `frontend/src/data/__tests__/history-timeline.spec.ts`, `frontend/src/data/__tests__/schemas.spec.ts`, `frontend/src/components/media/HistoryTimeline.astro`, `frontend/src/components/media/__tests__/HistoryTimeline.spec.ts`, `frontend/src/pages/acervo/index.astro`, `frontend/src/pages/acervo/[year].astro`, `frontend/src/pages/acervo/__tests__/index.spec.ts`, `frontend/src/pages/acervo/__tests__/year.spec.ts` |

## Objetivo: Transformar a página `/acervo` na narrativa histórica cronológica do ECOB — estruturada capítulo a capítulo pelos marcos **2017, 2018, 2019, 2020 e Próxima Edição** — preparada para que a organização escreva e expanda a história completa de cada edição no futuro sem quebrar o catálogo real de 59 registros fotográficos/audiovisuais e o Lightbox.

## Entidades
- EditionNarrativeFields { chapterLabel?: string, storyParagraphs?: string[], storyStatus?: 'rascunho_base' | 'historia_completa' }
- TimelineEditionChapter { kind: 'edition'!, id: string!, year: 2017 | 2018 | 2019 | 2020!, chapterNumber: string!, chapterLabel: string!, ordinal: string!, title: string!, subtitle: string!, storyParagraphs: readonly string[]!, storyStatus: 'rascunho_base' | 'historia_completa'!, highlights: readonly string[]!, coverImage: ImageMetadata!, photoCount: number!, videoCount: number!, href: string! }
- TimelineUpcomingChapter { kind: 'upcoming'!, id: 'capitulo-proxima-edicao'!, chapterNumber: '05'!, chapterLabel: string!, title: 'Próxima Edição'!, badgeLabel: string!, description: string!, state: 'acervo_preparacao' | 'edicao_anunciada'!, confirmedDateLabel?: string, primaryCta: { label: string!, href: string! }, secondaryCta: { label: string!, href: string! } }
- HistoryTimelineChapter = TimelineEditionChapter | TimelineUpcomingChapter

## Pré-condições
PC1: `SPEC 04`, `SPEC 06` e `SPEC 08` concluídas em `develop` (59 registros reais: 45 fotos + 14 vídeos; 4 edições JSON em `src/content/editions/`; filtros URL + Lightbox + Web Share verdes).
PC2: `src/content/editions/` DEVE manter estritamente os 4 arquivos históricos (`2017.json`, `2018.json`, `2019.json`, `2020.json`) — a "Próxima Edição" NUNCA cria um JSON fictício de edição, sendo derivada dinamicamente de `EVENT_STATUS`.

## Regras
R1: **Schema Narrativo Expansível nas Edições (`media-catalog.ts` + `editions/*.json`):**
  - Estender `createEditionSchema` em `frontend/src/lib/media-catalog.ts` com campos opcionais validados por Zod:
    - `chapterLabel?: string` (ex: `"Capítulo 01 • A Semente no Sertão"`)
    - `storyParagraphs?: string[]` (parágrafos narrativos que o organizador poderá ampliar no futuro mantendo o mesmo layout editorial; bloqueando conteúdo proibido via `cleanTextSchema`)
    - `storyStatus?: 'rascunho_base' | 'historia_completa'` (default `'rascunho_base'`)
  - Preencher em `2017.json`, `2018.json`, `2019.json` e `2020.json` um `chapterLabel` autêntico, `storyStatus: "rascunho_base"` e `storyParagraphs` baseados exclusivamente nos fatos reais já documentados (zero fatos inventados!).

R2: **Modelo Cronológico da Linha do Tempo (`history-timeline.ts`):**
  - Criar função pura `buildHistoryTimeline(editions, eventStatus)` em `frontend/src/data/history-timeline.ts` retornando **exatamente 5 capítulos em ordem cronológica crescente**:
    1. `2017` (`#capitulo-2017`)
    2. `2018` (`#capitulo-2018`)
    3. `2019` (`#capitulo-2019`)
    4. `2020` (`#capitulo-2020`)
    5. `Próxima Edição` (`#capitulo-proxima-edicao`, derivado de `EVENT_STATUS`)
  - Em `acervo_preparacao`, o capítulo `Próxima Edição` apresenta mensagem transparente de que o próximo capítulo está sendo preparado em Ouro Branco - AL (sem data futura falsa), com CTAs reais para `/programacao` e `/sobre`.
  - Em `edicao_anunciada`, exibe automaticamente o número da nova edição, data formatada e link oficial de inscrição.

R3: **Barra Sticky de Salto Rápido por Marco (Mobile-First, Zero JS Obrigatório):**
  - Em `/acervo`, renderizar barra de navegação rápida (`nav[aria-label="Linha do tempo das edições do ECOB"]`) com 5 âncoras táteis (`min-h-12`, rolagem horizontal `overflow-x-auto snap-x snap-mandatory` no mobile):
    - `2017` -> `#capitulo-2017`
    - `2018` -> `#capitulo-2018`
    - `2019` -> `#capitulo-2019`
    - `2020` -> `#capitulo-2020`
    - `Próxima Edição` -> `#capitulo-proxima-edicao` (destaque sutil em `mandacaru`)

R4: **Componente `HistoryTimeline.astro` (Espinha Editorial Dark Street Mobile-First):**
  - Layout Mobile-First (`360px–430px`): espinha dorsal vertical alinhada à **esquerda** (`border-l-2 border-grafite`, nós `ouro` para 2017–2020 e nó tracejado `mandacaru` para Próxima Edição — sem zig-zag apertado em telas estreitas). Em desktop (`lg:`), grid editorial 2 colunas com fotografia de capa HD limpa (`<Picture />` com `IMAGE_PRESETS.cover`, `quality={86}`, `getResponsiveWidths`) e bloco narrativo.
  - Cada capítulo histórico (`2017`–`2020`) exibe:
    - Ano em `font-display` de alto impacto (`2017`, `2018`, `2019`, `2020`), `ordinal` e `chapterLabel`
    - Título, subtítulo, parágrafos da história (`storyParagraphs`), marcos reais (`highlights`)
    - Nota editorial discreta quando `storyStatus === 'rascunho_base'` informando que o relato detalhado deste capítulo será expandido futuramente pela organização (preparando o espaço narrativo pedido pelo organizador!)
    - Contagem real de mídia (`X fotos` / `X fotos • Y vídeos`) e link tátil `>= 48px` `"Explorar capítulo de <ano> →"` apontando para `/acervo/<ano>`.
  - Capítulo `Próxima Edição`: estilizado com borda tracejada (`border-dashed border-mandacaru/60`) e selo em `mandacaru`, diferenciando passado documentado (`ouro`) do próximo capítulo em preparação (`mandacaru`).

R5: **Preservação Integral do Arquivo Vivo (59 Registros) & Conexão com `/acervo/[year]`:**
  - Em `/acervo/index.astro`: manter o H1 contendo `"História"` e `"Arquivo Vivo"` (ex: `"História & Arquivo Vivo do ECOB"`), seguido pela `HistoryTimeline` (`2017 → 2018 → 2019 → 2020 → Próxima Edição`), e logo abaixo a seção `#galeria-completa` preservando 100% intactos `[data-archive-root]`, `ArchiveFilters`, `ArchiveGrid` (todos os 59 itens reais, zero `<video>`, filtros sincronizados com URL) e `MediaLightbox`.
  - Em `/acervo/[year].astro`: exibir `chapterLabel`, `storyParagraphs` e nota editorial de narrativa expansível do capítulo; e no rodapé de navegação do ano mais recente (`2020`), conectar o slot direito ao capítulo **"Próxima Edição →"** apontando para `/acervo#capitulo-proxima-edicao`.

## Exemplo (User stories)
E1: Dado um visitante abrindo `/acervo` no celular (390px) Quando rola a página Então percorre a história cronológica do ECOB de **2017 → 2018 → 2019 → 2020 → Próxima Edição**, podendo saltar para qualquer ano pela barra de chips no topo ou entrar no capítulo completo `/acervo/<ano>`.
E2: Dado o organizador querendo contar a história completa de 2017 ou 2019 no futuro Quando adiciona novos parágrafos em `storyParagraphs` e muda `storyStatus` para `"historia_completa"` em `frontend/src/content/editions/2017.json` Então a página `/acervo` e `/acervo/2017` renderizam toda a história automaticamente sem alterar nenhum componente Astro.
E3: Dado um visitante chegando ao final da linha do tempo em `/acervo` Quando lê o 5º marco ("Próxima Edição") Então vê um capítulo honesto em preparação (destaque `mandacaru`, zero data inventada) com links diretos para `/programacao` e `/sobre`.
E4: Dado um visitante querendo assistir aos vídeos ou filtrar fotos em `/acervo` Quando continua para a seção da galeria completa abaixo da linha do tempo Então todos os 59 registros, filtros por URL (`?ano=&tipo=&tema=`), `VideoFacade` e `MediaLightbox` funcionam exatamente como antes.

## Invariantes (o que nunca pode quebrar)
I1: `src/content/editions/` mantém exatamente os 4 arquivos (`2017.json`, `2018.json`, `2019.json`, `2020.json`) e `getStaticPaths()` de `/acervo/[year]` gera exatamente as 4 rotas `[2017, 2018, 2019, 2020]`.
I2: A linha do tempo de `/acervo` renderiza SEMPRE os 5 marcos na ordem exata: `2017`, `2018`, `2019`, `2020`, `Próxima Edição`.
I3: `/acervo` continua renderizando exatamente `59` `[data-archive-item]` (`45` fotos + `14` vídeos via `VideoFacade`) e ZERO tags `<video>` no HTML estático inicial.
I4: ZERO `bg-lambe` (100% Dark Street), ZERO `style=` inline, ZERO cores hex hardcoded em `acervo/*.astro` e `components/media/*.astro`.
I5: Todo `<Picture />` em `HistoryTimeline.astro` declara `quality` explícito via `IMAGE_PRESETS.cover` e respeita `getResponsiveWidths()`.
I6: ZERO dados fictícios ou datas inventadas no capítulo "Próxima Edição" (derivado 100% de `EVENT_STATUS`).

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1, I1):** Atualizar `frontend/src/data/__tests__/schemas.spec.ts` validando os campos narrativos opcionais (`chapterLabel`, `storyParagraphs`, `storyStatus`), rejeição de texto proibido em `storyParagraphs` e manutenção exata dos 4 JSONs em `src/content/editions/`.
- [x] **T2 (Ref: R2, I2, I6):** Criar `frontend/src/data/__tests__/history-timeline.spec.ts` testando `buildHistoryTimeline()` para ordem exata `[2017, 2018, 2019, 2020, 'Próxima Edição']`, tanto em modo `acervo_preparacao` quanto em `edicao_anunciada`.
- [x] **T3 (Ref: R3, R4, I2, I4, I5):** Criar `frontend/src/components/media/__tests__/HistoryTimeline.spec.ts` via `renderAstro()` validando os 5 capítulos ordenados (`#capitulo-2017`..`#capitulo-proxima-edicao`), links `/acervo/2017`..`/acervo/2020`, destaque `Próxima Edição`, alvos táteis `min-h-12`, zero `style=` inline e zero `bg-lambe`.
- [x] **T4 (Ref: R3, R5, I2, I3, I4):** Atualizar `frontend/src/pages/acervo/__tests__/index.spec.ts` validando a barra de navegação cronológica (`2017`, `2018`, `2019`, `2020`, `Próxima Edição`), os 5 capítulos na ordem cronológica e a preservação integral dos 59 itens, filtros, `MediaLightbox` e 0 `<video>`.
- [x] **T5 (Ref: R5, I1):** Atualizar `frontend/src/pages/acervo/__tests__/year.spec.ts` validando exibição narrativa (`chapterLabel` / `storyParagraphs`) e link para `"Próxima Edição"` no rodapé de `/acervo/2020`.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde — 40 arquivos / 153 testes) e `cd frontend && npm run build` (0 erros — 10 páginas estáticas).

## Fora do escopo
- Criar arquivo JSON fictício `2025.json` ou `proxima.json` em `src/content/editions/`.
- Inventar histórias pessoais, datas exatas não documentadas ou depoimentos fictícios em nome da organização (usar apenas fatos já validados + espaço estruturado pronto para expansão futura).
- Remover a galeria filtrável de 59 registros ou o `MediaLightbox` de `/acervo`.
- Criar CMS externo ou banco de dados runtime (mantém 100% Astro SSG + JSON versionado no Git).
