# SPEC: Modalidades por Evidência Histórica, Letreiro Atualizado & Instagram Oficial v1.0

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `19-modalidades-por-evidencia-e-instagram-oficial.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 7 (Catálogo por Evidência & Canal Oficial)` |
| **Dependências** | `SPEC 03`, `SPEC 04`, `SPEC 05`, `SPEC 11`, `SPEC 14`–`18` |
| **Branch sugerida** | `feature/spec-19-modalidades-evidencia-instagram` |
| **Arquivos-alvo** | `frontend/src/lib/media-catalog.ts`, `frontend/src/data/site.ts`, `frontend/src/content/modalities/*.json`, `frontend/src/pages/{index.astro,modalidades.astro,sobre.astro,historia/proxima-edicao.astro}`, `frontend/src/sections/{ModalitiesBentoSection.astro,SponsorsSupportSection.astro}`, `frontend/src/components/layout/Footer.astro` e testes correspondentes |

## Objetivo: Organizar `/modalidades` e o Bento Grid da Home estritamente a partir das evidências reais das edições 2017–2020 (ordenadas por recorrência, separando Batalhas & Danças de Cultura Hip Hop & Conhecimento), consolidar o letreiro atualizado da Home e ativar o link oficial do Instagram `@encontro_cultural_ob` no Rodapé e nos blocos de Apoio/Patrocínio.

## Entidades
- ModalityItem { slug: string!, name: string!, format: string!, category: "battle" | "culture"!, editionCount: 1..4!, editionYearsLabel: string!, order: number!, featuredInHome: boolean!, tagline: string!, description: string!, rules: string[>=3]!, judgingCriteria: string[>=3]!, coverImage: ImageMetadata! }
- OfficialInstagram { url: "https://www.instagram.com/encontro_cultural_ob/"!, handle: "@encontro_cultural_ob"!, whatsappUrl: undefined, email: undefined }

## Pré-condições
PC1: Artefatos e páginas das 4 edições históricas (`2017`–`2020`) e Spec 18 concluídos em `develop`.
PC2: Edição local do usuário no `TICKER_ITEMS` de `frontend/src/pages/index.astro` preservada.
PC3: Nenhum registro real de Grafite nas edições 2017–2020 (permanece fora de `/modalidades` até existir evidência em evento).

## Regras
R1 (Letreiro / Ticker da Home): Manter exatamente os termos editados pelo usuário em `frontend/src/pages/index.astro`: `BATALHA DE OURO`, `UMA LENDA NUNCA MORRE`, `BREAKING 1VS1`, `BATALHAS 2VS2`, `CYPHERS`, `ALL STYLE DANCE`, `FREE STEP`, `GRAFITE`, `RAP`, `DJ`, `CONHECIMENTO`, `OURO BRANCO - AL`. `GRAFITE` fica exclusivamente no letreiro como referência cultural ao Hip Hop, sem card em `/modalidades`.
R2 (Catálogo de Modalidades por Evidência e Frequência): Expandir `frontend/src/content/modalities/` para exatamente **9 arquivos JSON** com evidência real nas edições 2017–2020, divididos em 2 categorias e ordenados da mais recorrente para a de 1 edição:
  - **Grupo 1 — Batalhas & Danças (`category: "battle"`):**
    1. `breaking-1vs1` (`4 edições • 2017–2020`, `featuredInHome: true`, `2019/breaking.jpg`)
    2. `cyphers` (`4 edições • 2017–2020`, `featuredInHome: true`, `2020/organizacao.jpg`)
    3. `free-step` (`4 edições • 2017–2020`, `featuredInHome: true`, `2017/organizacao5.jpg`)
    4. `breaking-2vs2` (`2 edições • 2019–2020`, `featuredInHome: true`, `2020/breaking2vs2.jpg`)
    5. `all-style-dance` (`1 edição • 2020`, `featuredInHome: false`, `2020/rap.jpg` — foto real com placa `1º Lugar All Style`)
    6. `batalha-kids` (`1 edição • 2018`, `featuredInHome: false`, `2018/freestep1.jpg`)
  - **Grupo 2 — Cultura Hip Hop & Conhecimento (`category: "culture"`):**
    7. `rap-mcs` (`2 edições • 2019–2020`, `featuredInHome: true`, `2020/rap4.jpg`)
    8. `conhecimento` (`2 edições • 2017 e 2020`, `featuredInHome: true`, `2020/acervo-06-B6850-yhjW0.jpg`)
    9. `dj` (`1 edição • 2020`, `featuredInHome: false`, `2020/dj.jpg` — DJ Pytter)
R3 (Página `/modalidades`):
  - Renderizar os 2 blocos distintos: `#batalhas-e-dancas` (com rótulos `Regras Objetivas` e `Critérios de Avaliação`) e `#cultura-e-conhecimento` (com rótulos `Como Acontece no ECOB` e `Evidências & Vivências Reais`, sem impor critérios artificiais de jurado a DJ ou Workshops).
  - Exibir o selo de recorrência histórica (`editionYearsLabel`) em cada frente e manter navegação rápida por âncoras (`min-h-12`) para as 9 frentes + `Código da Roda`.
  - Não incluir `Grafite` em `/modalidades`.
R4 (Home — `ModalitiesBentoSection.astro`):
  - Exibir os **6 destaques mais frequentes** (`featuredInHome: true`: Breaking 1vs1, Cyphers, Free Step, Breaking 2vs2, Rap & Batalhas de Rima, Conhecimento) em grid mobile-first equilibrado (`grid-cols-1 md:grid-cols-2 lg:grid-cols-6` com 2 linhas de 3 cards no desktop) com links `/modalidades#<slug>` e CTA para todas as 9 frentes em `/modalidades`.
R5 (Instagram Oficial `@encontro_cultural_ob`):
  - Definir `SITE_METADATA.instagramUrl = 'https://www.instagram.com/encontro_cultural_ob/'` em `frontend/src/data/site.ts`, mantendo `whatsappUrl: undefined` e `email: undefined`.
  - Exibir o link acessível no `Footer.astro` (`Canais Oficiais`) e como CTA direto nos blocos de **Apoio & Patrocínio** em `SponsorsSupportSection.astro` (Home `#apoio-patrocinio`) e `proxima-edicao.astro` (`#apoiar`), sempre com `target="_blank" rel="noopener noreferrer"` e `<span class="sr-only"> (abre em nova aba)</span>`.

## Exemplo (User stories)
E1: Dado um visitante acessando a Home no celular Quando vê a dobra Modalidades Então encontra os 6 destaques mais frequentes do ECOB com fotos reais e um botão para explorar todas as 9 frentes em `/modalidades`.
E2: Dado um visitante em `/modalidades` Quando navega pelos blocos Então distingue claramente "Batalhas & Danças" (ordenadas por frequência, com regras/critérios) e "Cultura Hip Hop & Conhecimento" (Rap, Workshops e DJ com evidências reais), sem nenhum item sem evidência como Grafite.
E3: Dado um potencial patrocinador lendo o bloco de Apoio na Home ou em Próxima Edição Quando toca em `@encontro_cultural_ob` Então abre o perfil oficial do ECOB no Instagram em nova aba.

## Invariantes (o que nunca pode quebrar)
I1: ZERO card de `Grafite` em `/modalidades` ou `src/content/modalities/` enquanto não houver registro real em evento.
I2: `whatsappUrl` e `email` permanecem `undefined` em `SITE_METADATA`; apenas `instagramUrl` oficial (`@encontro_cultural_ob`) é ativado.
I3: Estética 100% Dark Street (ZERO `bg-lambe`, ZERO cores hex hardcoded, ZERO `style=` inline), zero `<video>`/`<iframe>` iniciais, alvos táteis `min-h-12` e zero botões mortos na Home.
I4: Próxima Edição permanece em `acervo_preparacao` (zero `<time>` / zero data futura inventada).

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R2):** `schemas.spec.ts` e `media-integrity.spec.ts` validando os 9 arquivos em `src/content/modalities/`, novos campos de categoria/frequência e fotos reais (sem `*_thumb.jpg`).
- [x] **T2 (Ref: R1, R4, R5, E1):** `ModalitiesBentoSection.spec.ts` e `index.spec.ts` validando o novo Ticker (12 itens), os 6 destaques no Bento Grid e o link oficial `@encontro_cultural_ob` em `#apoio-patrocinio`.
- [x] **T3 (Ref: R2, R3, E2, I1):** `modalidades.spec.ts` validando as 9 frentes em 2 blocos (`#batalhas-e-dancas` e `#cultura-e-conhecimento`), ordem por recorrência, rótulos adequados sem jurados artificiais em Cultura/Conhecimento e ausência de Grafite em `/modalidades`.
- [x] **T4 (Ref: R5, E3, I2):** `Footer.spec.ts` e `proxima-edicao.spec.ts` validando `SITE_METADATA.instagramUrl` (`@encontro_cultural_ob`) com `target="_blank"`, `rel="noopener noreferrer"`, `(abre em nova aba)` e manutenção de `whatsappUrl`/`email` como `undefined`.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Criar card ou página de Grafite sem evidência real de evento.
- Adicionar WhatsApp, e-mail ou data confirmada para a 5ª edição.
- Alterar as histórias de 2017–2020 (Specs 14–17).
