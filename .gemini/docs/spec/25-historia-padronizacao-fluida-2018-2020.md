# SPEC 25 — Padronização Fluida das Páginas Históricas 2018–2020 no Molde de 2017

- **Status:** `Concluída`
- **Onda:** Onda 8 — Padronização Editorial da História
- **Dependências:** `SPEC 14`, `SPEC 15`, `SPEC 16`, `SPEC 17`, `SPEC 24`
- **Branch:** `feature/spec-24-acervo-2020-historia-fluida`

---

## Objetivo
Padronizar as páginas históricas `/historia/2018`, `/historia/2019` e `/historia/2020` seguindo o mesmo ritmo enxuto e fluido de `/historia/2017`: unificando a playlist do YouTube diretamente no hero de `2018` e `2019` (eliminando a seção separada `#playlist`), mantendo **exatamente 3 momentos com 1 foto cada (3 fotos por edição)** sem vídeos embutidos dentro de `#historia` (deixando os vídeos concentrados em `#videos`) e enxugando textos repetitivos entre introdução, momentos, pódio e cartaz/programação.

---

## Entidades
- **Páginas Históricas:** `frontend/src/pages/historia/2018.astro`, `2019.astro` e `2020.astro`.
- **Metadados de Edição:** `frontend/src/content/editions/2018.json`, `2019.json` e `2020.json`.
- **Componentes:** `EditionShell.astro`, `YouTubeFacade.astro`, `StoryChapterCard.astro`, `PodiumGrid.astro`, `PosterRelicSection.astro`.

---

## Pré-condições
- `SPEC 24` (R10) aplicada com numeração contígua `01..NN` e `2017.astro` validada como molde de referência.

---

## Regras (`R*`)

### R1 — Hero Unificado com Playlist em 2018 e 2019
- Em `2018.astro` e `2019.astro`, passar `heroMediaMode="custom"` em `<EditionShell>` e renderizar `<YouTubeFacade eager={true} />` diretamente em `slot="hero-media"`, eliminando a foto estática duplicada, a seção separada `#playlist` e o atalho `#playlist` em `quickLinks`.
- Capa da playlist em `2018.astro`: `@/assets/media/2018/05.jpg` (`PLYfD2v0csARw`).
- Capa da playlist em `2019.astro`: `@/assets/media/2019/02.jpg` (`PLJKi6-29ROP0`).
- Em `2020.astro`, manter `heroMediaMode="cover"` exibindo `2020/19.jpg` (edição sem playlist).

### R2 — 3 Momentos com 1 Foto Cada e Zero Vídeos Embutidos em `#historia`
- Em `2018.astro`, `2019.astro` e `2020.astro`, `#historia` apresenta 3 `<StoryChapterCard>` com alternância de layout `destaque` / `lado_a_lado` / `destaque`, **exatamente 1 foto por momento (3 `[data-story-media][data-type="image"]`)** e **zero vídeos embutidos** (`VideoFacade` permanece exclusivamente na seção `#videos` abaixo):
  - **2018:** 1º Momento `2018/05.jpg`, 2º Momento `2018/03.jpg`, 3º Momento `2018/06.jpg`.
  - **2019:** 1º Momento `2019/05.jpg`, 2º Momento `2019/04.jpg`, 3º Momento `2019/03.jpg`.
  - **2020:** 1º Momento `2020/45.jpg`, 2º Momento `2020/61.jpg`, 3º Momento `2020/48.jpg`.

### R3 — Redação Enxuta Sem Repetições e Verdade Cultural Preservada
- Simplificar `storyParagraphs[0]` em `editions/2018.json`, `2019.json` e `2020.json` e os parágrafos dos 3 momentos em `2018.astro`, `2019.astro` e `2020.astro` para evitar repetição da grade horária completa ou lista de pódios já exibidos em `#podio`/`#campeoes` e `#cartaz`.
- Preservar integralmente todos os fatos reais (Devanio Soares, João Elmir, Inhapi/PE, Sergipe, Wilas Freestyle, única representante do Rap, Isadora Mendes, RafaBreak, DJ Pytter, showcases e Prefeitura de Ouro Branco em `#cartaz`) e manter zero `Oz Tenório` (2019), zero `Alfinete`/`Dinho DB` (2020) e zero `ECOB` visível.

---

## Exemplos (`E*`)
- **E1:** Ao abrir `/historia/2018` ou `/historia/2019`, o visitante já encontra a playlist oficial do YouTube no topo (hero) ao lado da introdução, desce para os 3 momentos com 3 fotos limpas, confere os campeões e o cartaz, e acessa todas as fotos (`#fotos`) e vídeos (`#videos`) na parte inferior.
- **E2:** Ao abrir `/historia/2020`, o visitante vê 3 momentos com 1 foto cada (`45.jpg`, `61.jpg`, `48.jpg`) sem duplicação da grade horária, que fica concentrada em `#cartaz`.

---

## Invariantes (`I*`)
- **I1:** Zero `<video>` e zero `<iframe>` no HTML inicial.
- **I2:** Ausência de seção `#playlist` separada e de atalho `a[href="#playlist"]` em `2018.astro` e `2019.astro`.
- **I3:** Exatamente 3 `[data-story-media][data-type="image"]` e zero `button[data-video-facade]` dentro de `#historia` em `2018`, `2019` e `2020`.
- **I4:** Nenhuma rota pública ou JSON fictício criado para a 5ª Edição em `/historia`.

---

## Plano TDD & Critérios de Aceite
1. Atualizar `2018.spec.ts`, `2019.spec.ts` e `2020.spec.ts` antes da implementação (Red).
2. Atualizar `editions/{2018,2019,2020}.json` e `pages/historia/{2018,2019,2020}.astro` (Green).
3. Executar `cd frontend; npm run test` (100% verde) e `npm run build` (0 erros) e auditar `dist/historia/*.html`.

---

## Fora do escopo
- Alterações em `2017.astro` (molde preservado intacto).
- Criação de página pública ou dados fictícios da 5ª Edição (documentada apenas como blueprint privado em `SPEC 26`).
