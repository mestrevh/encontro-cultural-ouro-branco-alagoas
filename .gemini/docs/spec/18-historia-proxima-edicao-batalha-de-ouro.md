# SPEC: Repaginada "Batalha de Ouro — Uma Lenda Nunca Morre", BottomNav "Programação" & Espaço de Apoio/Patrocínio v1.0

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `18-historia-proxima-edicao-batalha-de-ouro.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 6 (Repaginada Visual & Próxima Edição)` |
| **Dependências** | `SPEC 03`, `SPEC 04`, `SPEC 05`, `SPEC 08`, `SPEC 13`, `SPEC 14`–`17` |
| **Branch sugerida** | `feature/spec-18-proxima-edicao-batalha-de-ouro` |
| **Arquivos-alvo** | `frontend/src/data/{batalha-de-ouro.ts,event-status.ts,navigation.ts}`, `frontend/src/components/layout/{Header.astro,BottomNav.astro,Footer.astro}`, `frontend/src/sections/{HeroSection.astro,NextEditionSpotlightSection.astro,SponsorsSupportSection.astro,ScheduleHighlightSection.astro,CommunityCtaSection.astro}`, `frontend/src/pages/{index.astro,programacao.astro,historia/proxima-edicao.astro}` e testes correspondentes |

## Objetivo: Repaginar o portal ECOB em torno do tema oficial da próxima edição — **"Batalha de Ouro — Uma Lenda Nunca Morre"** — valorizando as imagens oficiais do acervo (`capa-proxima-edicao.jpg` e `perfil-instagram.jpg`) na aba Início, Header/Footer e em `/historia/proxima-edicao`, renomear `"Info"` para `"Programação"` na navegação mobile (`BottomNav`) e criar espaços dedicados de **Apoio & Possíveis Patrocínios** na página inicial.

## Entidades
- UpcomingTheme { editionTitle: "Batalha de Ouro"!, tagline: "Uma Lenda Nunca Morre"!, fullTheme: string!, tributeName: "Aílon Silva"!, subtitle: string!, instagramPostUrl: string!, emblemAlt: string!, tributeArtworkAlt: string! }
- SponsorshipSlot { index: string!, tier: string!, availabilityLabel: string!, title: string!, description: string! }
- BottomNavItem { label: "Início" | "Modalidades" | "História" | "Programação"!, href: string!, icon: NavIcon! }

## Pré-condições
PC1: Imagens reais `frontend/src/assets/media/proxima-edicao/capa-proxima-edicao.jpg` (1080×1344, arte oficial de homenagem a Aílon Silva) e `frontend/src/assets/media/perfil-instagram.jpg` (150×150, brasão oficial "Encontro Cultural — Batalha de Ouro — Ouro Branco Alagoas") presentes no repositório com EXIF válido.
PC2: `EVENT_STATUS` permanece no modo honesto `acervo_preparacao` (zero data futura inventada).
PC3: Nenhum novo arquivo `.md` deve ser criado em `.gemini/docs/artefacts/` (dispensado explicitamente pelo usuário).

## Regras
R1 (Navegação Mobile — Programação): Em `frontend/src/data/navigation.ts` e `BottomNav.astro`, o 4º destino da barra inferior mobile (rota `/programacao`) deve exibir o rótulo **"Programação"** (removendo `"Info"`), com ícone de calendário, alvo tátil `min-h-12` e tipografia calibrada para caber sem overflow horizontal em 360px.
R2 (Identidade Visual Global — Brasão Batalha de Ouro): `Header.astro` e `Footer.astro` devem adotar o brasão oficial `perfil-instagram.jpg` otimizado via `<Picture>` (sem upscaling artificial acima de 150px) como emblema da marca `ECOB`, trazendo coerência visual com **"Batalha de Ouro — Uma Lenda Nunca Morre"** em todas as páginas.
R3 (Página `/historia/proxima-edicao`):
  - Manter único `<h1>` (`Próxima Edição`), destacar o tema **"Batalha de Ouro — Uma Lenda Nunca Morre"**, o brasão oficial (`perfil-instagram.jpg`) e a arte principal (`capa-proxima-edicao.jpg`, `eager`/`high`, usada também como `og:image`).
  - Exibir seção visual com ambas as imagens oficiais clicáveis para ampliação em tela cheia no `<MediaLightbox />` (`data-story-media` + `data-lightbox-trigger`).
  - Exibir seção `#apoiar` convidando apoiadores e patrocinadores para a próxima edição, preservando **zero `<time>` / zero data futura inventada**.
R4 (Repaginada da Home `/`):
  - Atualizar `EVENT_STATUS` e `TickerMarquee` para destacar **"Batalha de Ouro"** e **"Uma Lenda Nunca Morre"** mantendo o modo honesto `acervo_preparacao`.
  - Adicionar dobra dedicada `NextEditionSpotlightSection.astro` (`data-home-section="next-edition-spotlight"`) exibindo a arte oficial (`capa-proxima-edicao.jpg`), o brasão (`perfil-instagram.jpg`), o tema **"Batalha de Ouro — Uma Lenda Nunca Morre"** e CTAs diretos para `/historia/proxima-edicao` e `#apoio-patrocinio`.
  - Adicionar dobra dedicada `SponsorsSupportSection.astro` (`data-home-section="sponsors-support"`, `#apoio-patrocinio`) com:
    1. **4 locais/espaços visuais abertos** para possíveis patrocínios e apoios da próxima edição (Apoio Master, Comércio Local, Cultural & Premiação, Institucional & Mídia) claramente identificados como espaços abertos (zero marcas fictícias).
    2. **Prova social real** listando os 10 apoiadores locais reais de 2018 e o apoio institucional da Prefeitura Municipal de Ouro Branco (2020), com links para os cartazes reais (`/historia/2018#cartaz`, `/historia/2020#cartaz`).
  - Manter 0 botões mortos na Home (`button:not([data-hero-carousel-control]) === 0`), todas as imagens abaixo da dobra com `loading="lazy"` + `decoding="async"`, e link na `ArchivePreviewSection` para `Próxima Edição`.
R5 (Alinhamento em `/programacao` e `ScheduleHighlightSection`):
  - Exibir o tema **"Batalha de Ouro — Uma Lenda Nunca Morre"** e o brasão oficial em modo `acervo_preparacao`, preservando a mensagem enxuta *"Em breve teremos mais informações sobre a programação da próxima edição"* (zero grade simulada / zero `<ol>`).

## Exemplo (User stories)
E1: Dado um visitante acessando o site pelo celular (360px) Quando olha a barra de navegação inferior Então vê `Início`, `Modalidades`, `História` e `Programação` (não mais `Info`), todos com alvo tátil >= 48px e sem quebrar linha ou estourar largura.
E2: Dado um comerciante ou visitante rolando a página inicial (`/`) Quando passa pelo destaque da próxima edição e pela seção `#apoio-patrocinio` Então visualiza o tema "Batalha de Ouro — Uma Lenda Nunca Morre", as artes oficiais, os 4 espaços abertos para patrocínio e os apoiadores reais de edições anteriores.
E3: Dado um visitante clicando em `História → Próxima Edição` Quando toca na arte oficial de homenagem a Aílon Silva ou no brasão Então amplia a imagem em tela cheia no `MediaLightbox`.

## Invariantes (o que nunca pode quebrar)
I1: ZERO `<time>` em modo `acervo_preparacao`, ZERO marcas/patrocinadores fictícios e ZERO canais sociais inventados em `SITE_METADATA`.
I2: ZERO `<video>` e ZERO `<iframe>` no HTML inicial de todas as páginas.
I3: Estética 100% Dark Street: ZERO `bg-lambe`, ZERO cores hex hardcoded (`#...`) e ZERO atributo `style=` inline.
I4: Alvos táteis mínimos `min-h-12` (>= 48px), `overflow-x-clip` e zero overflow horizontal em 360px–430px.
I5: Nenhum arquivo `.md` criado em `.gemini/docs/artefacts/`.

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1, E1, I4):** `BottomNav.spec.ts` validando o 4º item com texto exato `"Programação"` (`/programacao`), alvo `min-h-12`, ícone de calendário e `aria-current="page"`.
- [x] **T2 (Ref: R2, I3):** `Header.spec.ts` e `Footer.spec.ts` validando o brasão oficial `<picture>`/`<img>` (`Batalha de Ouro`), zero `style=` inline e zero hex hardcoded.
- [x] **T3 (Ref: R3, E3, I1–I4):** `proxima-edicao.spec.ts` validando 1 `<h1>`, tema `"Batalha de Ouro"` / `"Uma Lenda Nunca Morre"`, `<Picture>` de `capa-proxima-edicao.jpg` e `perfil-instagram.jpg`, gatilhos de `MediaLightbox`, `<dialog data-media-lightbox>`, seção `#apoiar`, `og:image` raster e zero `<time>`/`<video>`/`<iframe>`/`bg-lambe`/`style=`/hex.
- [x] **T4 (Ref: R4, R5, E2, I1–I4):** `index.spec.ts`, `programacao.spec.ts` e `ScheduleHighlightSection.spec.ts` validando as 10 dobras da Home (`next-edition-spotlight` e `sponsors-support`), arte e brasão da Batalha de Ouro na Home, os 4 espaços abertos de apoio/patrocínio + apoiadores históricos reais, zero botões mortos e imagens abaixo da dobra `lazy`/`async`.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Criar novo arquivo `.md` em `.gemini/docs/artefacts/`.
- Inventar datas futuras, valores de cota de patrocínio ou logotipos de marcas fictícias.
- Alterar as histórias já concluídas de 2017–2020 (Specs 14–17).
