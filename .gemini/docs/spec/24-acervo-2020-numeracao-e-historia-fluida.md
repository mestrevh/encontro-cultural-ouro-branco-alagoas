# SPEC 24 — Acervo 2020 (Fotos & Vídeos), Numeração Padronizada e História Fluida

- **Status:** `Concluída`
- **Onda:** Onda 8 — Curadoria de Acervo, Padronização Numérica & Experiência Fluida da História
- **Dependências:** `SPEC 04`, `SPEC 14`, `SPEC 15`, `SPEC 16`, `SPEC 17`, `SPEC 22`, `SPEC 23`
- **Branch:** `feature/spec-24-acervo-2020-historia-fluida`

---

## Objetivo
Incorporar o acervo completo de fotos (53 referências do Instagram com deduplicação) e 9 vídeos reais da 4ª Edição (2020), sincronizar as remoções/movimentações locais de mídia, padronizar a nomenclatura dos arquivos por numeração sequencial (`01.jpg`, `02.jpg`, ... e `01.mp4`, `02.mp4`, ...), substituir a galeria filtrada por tags na História por **2 seções independentes (`#fotos` e `#videos`)** e eliminar repetições visuais e textuais (badges retangulares, `Capítulo 0X`, bullets duplicados, `metaBadges` e rodapé duplo) em `/historia` e `/historia/2017`–`2020`.

---

## Entidades
- **Acervo de Fotos (`frontend/src/assets/media/{2017,2018,2019,2020}/`)**: Fotos históricas numeradas (`01.jpg`..`NN.jpg`) e relíquias gráficas (`cartaz-2018.jpg`, `cartaz-2019.jpg`, `cartaz-2020.jpg`, `programacao-2020.jpg`).
- **Capas de Vídeo 2020 (`frontend/src/assets/media/2020/posters/01.jpg`..`09.jpg`)**: Miniaturas otimizadas via `astro:assets` para os 9 vídeos de 2020.
- **Vídeos Locais (`frontend/public/media/{2018,2019,2020}/01.mp4`..`NN.mp4`)**: Arquivos MP4 (`< 25 MiB`) servidos sob demanda via `VideoFacade`.
- **Catálogo (`gallery.json`, `editions/*.json`, `modalities/*.json`, `hero-slides.ts`)**: Fonte estruturada validada por Zod (`media-catalog.ts`).
- **Componentes da História (`EditionShell.astro`, `StoryChapterCard.astro`, `PosterRelicSection.astro`, `HistoryTimeline.astro`, `ArchiveGrid.astro`)**.

---

## Pré-condições
- `SPEC 22` e `SPEC 23` concluídas em `develop`.
- Ambiente com Python 3.14 (`yt-dlp`) e Node `sharp` disponíveis para download, normalização EXIF e inspeção de dimensões.
- Verdade cultural baseada estritamente em `.gemini/docs/artefacts/2017.md`–`2020.md`.

---

## Regras (`R*`)

### R1 — Download, Deduplicação e Sincronização do Acervo
- Baixar todas as 53 referências de fotos de 2020 listadas pelo usuário para `frontend/src/assets/media/2020/`, deduplicando por hash SHA-256 e similaridade perceptual contra os arquivos já existentes na pasta.
- Baixar os 9 vídeos de 2020 para `frontend/public/media/2020/01.mp4`..`09.mp4` (*Workshop*, *Jurado*, *Breaking 1vs1* [2], *Breaking 2vs2* [4], *Rap*), garantindo tamanho `> 0` e `< 25 MiB` por arquivo, além de suas 9 capas em `frontend/src/assets/media/2020/posters/01.jpg`..`09.jpg`.
- Sincronizar as remoções locais (`2017/evento2.jpg`, `2017/organizacao8.jpg`, `2020/organizacao1.jpg`, `2020/organizacao3.jpg`, `2020/organizacao6.jpg`, `2020/rap.jpg`, `2020/rap2.jpg`), substituir o 5º slide removido de `hero-slides.ts` por foto HD paisagem existente de 2017 e corrigir `perfil-instagram.jpg` para `proxima-edicao/perfil-instagram.jpg`.
- Garantir `EXIF orientation === 1` (ou `undefined`) em 100% das imagens em `frontend/src/assets/media/`.

### R2 — Padronização Numérica Global de Fotos e Vídeos
- Numerar com 2 dígitos (`01.<ext>`, `02.<ext>`, ...) todas as fotos de eventos em `2017/`, `2018/`, `2019/` e `2020/`, preservando os nomes explícitos apenas para as 4 artes oficiais (`cartaz-2018.jpg`, `cartaz-2019.jpg`, `cartaz-2020.jpg`, `programacao-2020.jpg`) e `proxima-edicao/`.
- Numerar com 2 dígitos (`01.mp4`, `02.mp4`, ...) todos os vídeos MP4 em `public/media/2018/`, `public/media/2019/` e `public/media/2020/`.
- Atualizar `media-catalog.ts` (`publicVideoSrcSchema` aceitando `2020` e `assetImagePathSchema` aceitando `2020/posters/`), `gallery.json`, `editions/*.json`, `modalities/*.json` e `pages/historia/*.astro`.

### R3 — Remoção Total de Tags/Filtros e Separação em `#fotos` e `#videos`
- Remover `<ArchiveFilters />` das páginas de edição (`EditionShell.astro`), eliminando filtros e chips (`Tudo`, `Fotos`, `Vídeos`, `Todos`, `Breaking`, `1vs1`, `2vs2`, `Kids`, `Cypher`, `Free Step`).
- Exibir duas seções independentes na página da edição:
  - `#fotos` (**Fotos**): todas as fotos da edição, sem repetir o rótulo `"Foto"` abaixo de cada card (`showTypeLabel={false}` em `ArchiveGrid.astro`).
  - `#videos` (**Vídeos**): exibida quando `videoItems.length > 0` (`2018`, `2019`, `2020`), renderizando os vídeos via `VideoFacade` sob demanda.
- Atualizar os atalhos (`quickLinks`) das páginas de edição para `#fotos` e `#videos`.

### R4 — Páginas de Edição Fluidas e Sem Repetições
- Em `EditionShell.astro`: remover as 3 caixas retangulares (`<Badge>`) do topo, remover `edition.chapterLabel` (`Capítulo 0X`), remover a lista `edition.highlights` no hero e unificar o gancho + barra de navegação entre edições em um único bloco de transição cronológica.
- Em `StoryChapterCard.astro`: substituir os `<Badge>` retangulares (`stepLabel` + `timeLabel`) por marcadores tipográficos em trilho vertical contínuo.
- Em `PosterRelicSection.astro`: remover a faixa de chips retangulares (`metaBadges`) preservando integralmente os dados factuais no texto, pôsteres, horários, DJ/jurados e apoiadores.

### R5 — Linha do Tempo (`/historia`) Fluida
- Em `HistoryTimeline.astro`: remover `<Badge>` de `ordinal` e o texto `Capítulo 0X`, exibindo apenas `Ano · Edição`, título, **1 parágrafo resumo**, resumo de mídia e botão direto `Explorar edição de <ano> →`.

### R6 — Verdade Cultural, Dark Street e Zero `ECOB`
- Preservar integralmente os fatos de `.gemini/docs/artefacts/*.md` (zero `Oz Tenório` em 2019; zero `Alfinete`/`Dinho DB` em 2020; pódios, programação de 2020, DJ Pytter, jurados e apoiadores de 2018 intactos), as paletas por edição (`data-edition-theme`), zero `<video>`/`<iframe>` iniciais e zero `\bECOB\b` no HTML compilado.

### R7 — Catálogo Numerado para Escolha Posterior
- Produzir no walkthrough a tabela completa de mapeamento numérico de todas as fotos e vídeos (2017–2020, incluindo shortcodes e índices do Instagram) para permitir seleção rápida das imagens em cada seção.

### R8 — Hero Carrossel Limpo e Letras com Contorno em `/historia`
- Aplicar contorno escuro nas letras do título (`<h1>`, classe `.hero-title-outline`) e do subtítulo (`<p>`, classe `.hero-copy-outline`) em `global.css`, além de scrim escuro reforçado sobre as fotos para destacar a leitura.
- Remover os controles sobre o carrossel: botões pausar/anterior/próxima (`||`, `<`, `>`), contador `01 / 05`, legenda truncada e seletor de pontos (`[data-carousel-dot]`).
- Remover os botões de anos (`2017`–`2020`) de cima das fotos e posicionar a barra de anos (`<nav aria-label="Acessar edições por ano">`) **abaixo** do bloco do carrossel (`border-t border-grafite bg-pedra/95`).
- Manter integralmente o autoplay automático a cada `4500ms` com crossfade `duration-700` via `hero-carousel.ts`.

### R9 — Expansão do Acervo de Fotos 2019 e 2018 (Sem Duplicatas)
- Baixar as 12 referências do Instagram de 2019 e as 2 referências de 2018 (`Bs_f8fZBSez` e `Bswk3bjB1ft`).
- Deduplicar rigorosamente contra o acervo já existente (por URL canônica, SHA-256 e similaridade perceptual dHash):
  - `Bs_f8fZBSez` já corresponde a `2018/03.jpg` (`2018-breaking-campeoes-1vs1`); nunca duplicar o item na galeria, aplicando upgrade de resolução in-place apenas se a imagem baixada for maior.
  - Numerar sequencialmente a partir de `06.jpg` apenas as fotos genuinamente novas, com normalização EXIF (`orientation === 1`).
- Atualizar `gallery.json`, `editions/2018.json` e `editions/2019.json` mantendo zero `ECOB` visível e zero `Oz Tenório` em 2019.

### R10 — Curadoria do Carrossel de `/historia`, Limpeza de Duplicatas e Renumeração Contígua
- Atualizar `HERO_SLIDE_CURATION` (usado na página `/historia` em `HistoryCarouselSection.astro`) com as 5 fotos escolhidas na ordem exata:
  1. `2017/02.jpg` (renumerada para `2017/01.jpg`, ID `2017-evento-quadra-coberta-02`)
  2. `2018/02.jpg` (ID `2018-breaking-batalha-02`)
  3. `2019/03.jpg` (renumerada para `2019/02.jpg`, ID `2019-premiados-terceira-edicao`)
  4. `2020/22.jpg` (renumerada para `2020/19.jpg`, ID `2020-rap-encontro-noturno-02`)
  5. `2020/17.jpg` (renumerada para `2020/15.jpg`, ID `2020-organizacao-familias-crews`)
- Sincronizar as 4 exclusões realizadas pelo usuário (`2017/01.jpg`, `2017/07.jpg`, `2019/02.webp`, `2019/04.webp`) e remover os 3 disparos quase idênticos de 2020 (`2020/08.jpg`, `2020/15.jpg`, `2020/21.jpg`).
- Garantir numeração contígua `01..NN` sem lacunas em todas as pastas históricas (`2017`: `01..12`, `2018`: `01..06`, `2019`: `01..15`, `2020`: `01..69`), totalizando **106 fotos de edição**, **23 vídeos** e **129 itens** em `gallery.json`.

---

## Exemplos (`E*`)
- **E1:** Ao acessar `/historia/2020`, o visitante vê abertura enxuta, linha do tempo do dia (Manhã -> Tarde -> Encerramento na Praça), Pódio, Cartaz & Programação, seção **Fotos** com todas as fotos da 4ª Edição (sem barras de filtro) e seção **Vídeos** com os 9 vídeos categorizados (*Workshop*, *Jurado*, *Breaking 1vs1*, *Breaking 2vs2*, *Rap*), abrindo sob demanda no Lightbox.
- **E2:** Ao acessar `/historia`, a linha do tempo exibe os 4 anos (2017 -> 2020) sem `Capítulo 0X`, sem badges retangulares e sem repetição de bullets.

---

## Invariantes (`I*`)
- **I1:** Zero `<video>` e zero `<iframe>` no HTML inicial.
- **I2:** 100% das imagens em `src/assets/media/` com `EXIF orientation === 1` ou `undefined`.
- **I3:** 100% dos MP4s em `public/media/` com tamanho `< 25 MiB` e zero arquivos órfãos.
- **I4:** Zero `bg-lambe`, zero `style=` inline, zero `#hex` hardcoded e zero `\bECOB\b` no HTML renderizado.
- **I5:** Zero ocorrência de `[data-archive-filters]`, `Capítulo 01..04`, `Oz Tenório` (2019), `Alfinete` ou `Dinho DB` (2020).

---

## Plano TDD & Critérios de Aceite
1. Atualizar `media-integrity.spec.ts`, `schemas.spec.ts`, `HistoryTimeline.spec.ts`, `2017.spec.ts`–`2020.spec.ts` e `SponsorsMarqueeSection.spec.ts` antes de editar os componentes/páginas (Red).
2. Implementar alterações em `media-catalog.ts`, coleções/dados, `ArchiveGrid.astro`, `EditionShell.astro`, `StoryChapterCard.astro`, `PosterRelicSection.astro`, `HistoryTimeline.astro` e páginas de história (Green).
3. Executar `cd frontend && npm run test` e `cd frontend && npm run build` com 0 erros.
4. Auditar `dist/**/*.html` confirmando zero `\bECOB\b`, zero `<video>`/`<iframe>`, zero `[data-archive-filters]` e presença de `#fotos` e `#videos`.

---

## Fora do escopo
- Alteração manual das fotos específicas exibidas nas seções narrativas além do mapeamento automático equivalente (será feito em passo seguinte após análise das fotos numeradas pelo usuário).
- Alterações na Home (`/`), `/modalidades`, `/programacao` ou `/sobre` além da correção do caminho de `perfil-instagram.jpg` e `coverImage` em `modalities/*.json`.
