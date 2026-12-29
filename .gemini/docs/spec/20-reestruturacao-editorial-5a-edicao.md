# SPEC: Reestruturação Editorial Anti-AI-Slop — 5ª Edição, Programação Cartaz, Modalidades 1vs1/2vs2 & Hub História v1.0

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `20-reestruturacao-editorial-5a-edicao.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 8 (Reestruturação Editorial Anti-AI-Slop)` |
| **Dependências** | `SPEC 01`–`19` |
| **Branch sugerida** | `feature/spec-20-reestruturacao-editorial-5a-edicao` |
| **Arquivos-alvo** | `frontend/src/data/{navigation.ts,event-status.ts,schedule.ts,history-timeline.ts,faq.ts}`, `frontend/src/content/modalities/*.json`, `frontend/src/components/{layout/Header.astro,media/HistoryTimeline.astro,historia/EditionShell.astro,schedule/SchedulePoster.astro}`, `frontend/src/sections/{HeroSection.astro,HistoryCarouselSection.astro,ModalitiesBentoSection.astro,EventDirectInfoSection.astro}`, `frontend/src/pages/{index.astro,programacao.astro,modalidades.astro,sobre.astro,404.astro,historia/index.astro,historia/2020.astro}`, `frontend/public/_redirects` e testes correspondentes |

## Objetivo: Eliminar a estética genérica ("AI slop") da página inicial e da navegação, transformando `/` na página direta da 5ª Edição (com programação hora a hora inspirada no cartaz de 2020), reduzindo `/modalidades` para Breaking 1vs1 e Breaking 2vs2, movendo o carrossel fotográfico para o novo hub `/historia` e removendo "Próxima Edição" de História.

## Entidades
- NavItem { label: string!, href: string!, activePrefix?: string, icon: NavIcon!, showInHeader: boolean!, showInBottomNav: boolean!, children?: NavChildItem[] }
- ScheduleSlot { id: string!, dayLabel: string!, period: "manha" | "pausa" | "tarde"!, timeLabel: string!, startTime: string!, endTime?: string, title: string!, category: ScheduleCategory!, description: string!, confirmed: boolean! }
- ModalityItem { slug: "breaking-1vs1" | "breaking-2vs2"!, name: string!, format: "1vs1" | "2vs2"!, category: "battle"!, order: 1 | 2!, featuredInHome: true!, tagline: string!, description: string!, rules: string[>=3]!, judgingCriteria: string[>=3]!, coverImage: ImageMetadata! }
- TimelineEditionChapter { kind: "edition"!, id: string!, year: 2017 | 2018 | 2019 | 2020!, chapterNumber: string!, chapterLabel: string!, ordinal: string!, title: string!, subtitle: string!, storyParagraphs: string[>=1]!, storyStatus: EditionStoryStatus!, highlights: string[>=1]!, coverImage: ImageMetadata!, photoCount: number!, videoCount: number!, href: string! }

## Pré-condições
PC1: Specs `01`–`19` concluídas em `develop`.
PC2: 58 fotos históricas (`2017`–`2020`) + 2 assets editoriais (`perfil-instagram.jpg` e `proxima-edicao/capa-proxima-edicao.jpg`) e 14 vídeos MP4 preservados sem alterações destrutivas em `src/assets/media/` e `public/media/`.
PC3: `EVENT_STATUS.state` permanece `'acervo_preparacao'` até confirmação oficial da data da 5ª Edição.

## Regras
R1 (Navegação Reordenada):
  - `NAV_ITEMS` deve seguir estritamente a ordem:
    1. `5ª Edição` (`href: "/"`)
    2. `Programação` (`href: "/programacao"`)
    3. `Modalidades` (`href: "/modalidades"`)
    4. `História` (`href: "/historia"`, `activePrefix: "/historia"`, `children`: `Linha do Tempo` `/historia`, `2017`, `2018`, `2019`, `2020` — sem `Próxima Edição`)
    5. `Sobre` (`href: "/sobre"`)
  - `BottomNav` mobile exibe exatamente os 4 primeiros itens (`5ª Edição`, `Programação`, `Modalidades`, `História`).
  - No `Header`, subitens de `História` usam igualdade exata de pathname normalizado para `aria-current="page"` (em `/historia/2019`, apenas `2019` e o `<summary>` ficam ativos, não `Linha do Tempo`).

R2 (Home `/` — 5ª Edição Enxuta em 4 Blocos Diretos):
  - A página inicial (`/`) representa diretamente a **5ª Edição — Batalha de Ouro** em 4 blocos objetivos:
    1. `fifth-edition-hero` (`HeroSection.astro` estático, sem carrossel e sem `<button>`): `<h1>` com `status.headline`, homenagem `Batalha de Ouro — Uma Lenda Nunca Morre • Em memória de Aílon Silva`, brasão (`perfil-instagram.jpg`), arte oficial (`capa-proxima-edicao.jpg` com `eager`/`high`/`sync`), `<dl>` HTML5 válido com 4 dados diretos (Data, Local, Entrada, Modalidades) e CTAs para `/programacao` e `/historia`.
    2. `schedule-poster` (`SchedulePoster.astro` dentro de `SectionWrapper`): grade hora a hora inspirada no cartaz de 2020 com link opcional para `/programacao`.
    3. `modalities` (`ModalitiesBentoSection.astro`): apenas os 2 cards principais (**Breaking 1vs1** e **Breaking 2vs2**) em grid `grid-cols-1 md:grid-cols-2` e CTA para `/modalidades`.
    4. `event-info` (`EventDirectInfoSection.astro`): localização em Ouro Branco - AL + Google Maps (`target="_blank" rel="noopener noreferrer"` + `sr-only`) e canal oficial `@encontro_cultural_ob` + links `/modalidades#codigo-da-roda` e `/historia`.
  - Remover da Home: `TickerMarquee`, `NextEditionSpotlightSection`, `ManifestoSection`, `ArchivePreviewSection`, `SponsorsSupportSection`, `PracticalInfoSection` e `CommunityCtaSection`.

R3 (Programação Hora a Hora — Estilo Cartaz `programacao-2020.jpg`):
  - `SchedulePoster.astro` organiza a programação em 2 colunas no desktop (`md:grid-cols-2`) / 1 coluna cronológica no mobile:
    - Coluna esquerda: **`Início — 8h da Manhã`** (slots `manha`: `08h` Cypher de Abertura, `09h às 10h` Showcases, `11h às 12h` Workshops) + faixa **`12h — Pausa para Almoço`** (`pausa`).
    - Coluna direita: **`Finalizando — 5h da Tarde`** (slots `tarde`: `13h` DJ Música Livre, `13h30` Breaking 1vs1, `15h às 16h` Breaking 2vs2, `16h às 17h` Cypher MC's & Encerramento).
  - Apenas `Breaking 1vs1` e `Breaking 2vs2` aparecem como batalhas competitivas.
  - Quando `status.state === 'acervo_preparacao'`, exibe aviso honesto **`Previsão — horários sujeitos a confirmação`** e `Data oficial: Em breve` (ZERO `<time>` e ZERO data futura inventada).
  - Quando `status.state === 'edicao_anunciada'`, exibe `<time datetime={status.confirmedDateIso}>` e renderiza somente slots com `confirmed: true` (ou mensagem `"Horários detalhados serão publicados em breve."` se não houver slots confirmados).

R4 (Modalidades Enxutas — Apenas Breaking 1vs1 e Breaking 2vs2):
  - Manter apenas 2 arquivos em `frontend/src/content/modalities/`: `breaking-1vs1.json` (`order: 1`, `featuredInHome: true`) e `breaking-2vs2.json` (`order: 2`, `featuredInHome: true`). Remover os outros 7 JSONs (`all-style-dance`, `batalha-kids`, `conhecimento`, `cyphers`, `dj`, `free-step`, `rap-mcs`).
  - `/modalidades` exibe apenas Breaking 1vs1 e Breaking 2vs2 (com fotos HD, `Regras Objetivas` e `Critérios de Avaliação`) + `#codigo-da-roda` conciso + CTAs para `/programacao` e `/historia`. Remover o bloco `Cultura Hip Hop & Conhecimento`.

R5 (Hub `/historia` com Carrossel e Remoção de "Próxima Edição" de História):
  - Criar `frontend/src/pages/historia/index.astro` contendo `HistoryCarouselSection.astro` (carrossel fotográfico WAI-ARIA APG com 5 fotos HD 2017–2020, `hero-carousel.ts`, `<h1>História do ECOB</h1>`, atalhos para `2017`–`2020`) + `HistoryTimeline.astro` com exatamente os 4 capítulos históricos (`2017`, `2018`, `2019`, `2020`).
  - Remover `frontend/src/pages/historia/proxima-edicao.astro`, seu teste e toda referência a "Próxima Edição" em `history-timeline.ts`, `HistoryTimeline.astro` e `EditionShell.astro`.
  - Em `EditionShell.astro`, a barra superior oferece `Todas` (`/historia`) + `2017`–`2020`; na edição 2020, o próximo passo na barra inferior e no gancho final aponta para `/` (`5ª Edição — Batalha de Ouro`).
  - Atualizar `frontend/public/_redirects`: `/acervo /historia 301`, `/acervo/:year /historia/:year 301`, `/historia/proxima-edicao / 301`, `/artistas /modalidades 301`, `/batalhas /modalidades 301` (remover `/historia /historia/2017 302`).

## Exemplo (User stories)
E1: Dado um visitante acessando `/` no celular Quando carrega a página Então vê imediatamente a identidade da 5ª Edição (Batalha de Ouro), a programação hora a hora prevista, Breaking 1vs1 e Breaking 2vs2 e as informações práticas com Instagram oficial, sem enrolação ou blocos genéricos.
E2: Dado um visitante clicando em "História" na navegação Quando abre `/historia` Então encontra o carrossel fotográfico WAI-ARIA das edições 2017–2020 no topo e a linha do tempo dos 4 anos históricos, sem "Próxima Edição".
E3: Dado um visitante acessando `/modalidades` Quando navega pela página Então encontra exclusivamente Breaking 1vs1, Breaking 2vs2 e o Código da Roda.

## Invariantes (o que nunca pode quebrar)
I1: Estética 100% Dark Street (ZERO `bg-lambe`, ZERO cores hex hardcoded, ZERO `style=` inline).
I2: Zero `<video>` e zero `<iframe>` no HTML inicial; zero `<a><button>`; alvos táteis `min-h-12`.
I3: Verdade cultural: zero data futura inventada em `acervo_preparacao`, zero `<time>` sem data oficial, e `@encontro_cultural_ob` como único canal social ativo (`whatsappUrl: undefined`, `email: undefined`).
I4: Zero links internos quebrados para `/historia/proxima-edicao` ou `/batalhas`.
I5: Preservar integralmente as 4 páginas anuais (`/historia/2017`–`2020`), os 72 registros da galeria e as 60 imagens de `src/assets/media/`.

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1):** `Header.spec.ts`, `BottomNav.spec.ts` e `Footer.spec.ts` validando a nova ordem (`5ª Edição`, `Programação`, `Modalidades`, `História`, `Sobre`), remoção de `Próxima Edição` e `aria-current="page"` exato nos subitens de História.
- [x] **T2 (Ref: R2, R3, E1, I1–I3):** `HeroSection.spec.ts`, `SchedulePoster.spec.ts`, `ModalitiesBentoSection.spec.ts`, `index.spec.ts` e `programacao.spec.ts` validando a Home em 4 blocos, programação estilo cartaz 08h–17h em modo previsão vs anunciada, e apenas 2 modalidades.
- [x] **T3 (Ref: R4, E3):** `schemas.spec.ts`, `media-integrity.spec.ts`, `guests-faq.spec.ts` e `modalidades.spec.ts` validando exatamente 2 modalidades (`breaking-1vs1`, `breaking-2vs2`) e redirects em `public/_redirects`.
- [x] **T4 (Ref: R5, E2, I4, I5):** `HistoryCarouselSection.spec.ts`, `history-timeline.spec.ts`, `HistoryTimeline.spec.ts`, `historia/index.spec.ts` e `2017`–`2020.spec.ts` validando o carrossel em `/historia`, 4 capítulos sem `Próxima Edição`, remoção de `proxima-edicao.astro` e atualização de `404.spec.ts`/`sobre.spec.ts`.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Criar data falsa, local falso ou formulário de inscrição para a 5ª Edição.
- Alterar as narrativas ou registros históricos das edições 2017–2020 (Specs 14–17).
- Reintroduzir carrossel na Home (`/`) ou modalidades removidas.
