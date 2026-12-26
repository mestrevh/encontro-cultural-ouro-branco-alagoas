# SPEC: História Completa da 4ª Edição (2020) v1.0

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `17-historia-2020-quarta-edicao.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 6 (Histórias Completas por Edição)` |
| **Dependências** | `SPEC 04`, `SPEC 06`, `SPEC 08`, `SPEC 10`, `SPEC 12`, `SPEC 13` |
| **Branch sugerida** | `feature/spec-14-17-historias-edicoes` |
| **Arquivos-alvo** | `frontend/src/content/editions/2020.json`, `frontend/src/pages/historia/2020.astro`, `frontend/src/pages/historia/__tests__/2020.spec.ts` |

## Objetivo: Entregar a página dedicada `/historia/2020` (04/01/2020) com narrativa em 3 momentos (workshops, DJ Pytter/batalhas e encerramento na praça), pódio oficial das 3 modalidades, cartaz + programação oficial (08h–17h) com jurados corrigidos e galeria completa de 30 fotos filtráveis por tema.

## Entidades
- Edition2020 { year: 2020!, ordinal: "4ª Edição"!, eventDate: "04 de janeiro de 2020"!, eventLocation: "Quadra Poliesportiva de Ouro Branco e Praça — Ouro Branco, AL"!, subtitle: "O Free Step saiu de cena, mas a cultura Hip Hop floresceu — com DJ Pytter no comando, as conexões estavam mais fortes"!, storyStatus: "historia_completa"!, photoCount: 30!, videoCount: 0!, coverImage: "../../assets/media/2020/rap4.jpg"! }
- ScheduleSlot2020 { time: string!, activity: string! } // 9 faixas de 08h00 às 17h00
- Podium2020 { breaking1vs1: [1, 2, 3]!, breaking2vs2: [1, 2, 3]!, allStyleDance: [1, 2, 3]! }
- Judges2020 { officialDj: "DJ Pytter"!, judges: ["Junior GS", "RafaBreak", "Chaverico", "Borracha"]!, institutionalSupport: "Prefeitura Municipal de Ouro Branco"! }

## Pré-condições
PC1: Artefato `.gemini/docs/artefacts/2020.md` aprovado com `status: "pronta_para_site"`.
PC2: 30 fotos reais em `frontend/src/assets/media/2020/` (19 anteriores + `cartaz-2020.jpg` + `programacao-2020.jpg` + 9 `acervo-01..09`) catalogadas em `gallery.json`.
PC3: Componentes compartilhados (`EditionShell`, `StoryChapterCard`, `PodiumGrid`, `PosterRelicSection`) disponíveis.

## Regras
R1: A página `/historia/2020` deve renderizar dentro de `EditionShell` com único `<h1>` (`4º Encontro Cultural de Ouro Branco`), data **`04 de janeiro de 2020`**, local `Quadra Poliesportiva de Ouro Branco e Praça — Ouro Branco, AL`, lema *"Arte e Cultura na Kebrada de Ouro Branco Alagoas"*, subtítulo oficial e botão `Compartilhar edição`.
R2: Renderizar os **3 momentos cronológicos** via `StoryChapterCard`:
  - **1º Momento (Manhã):** Cypher de abertura, Showcases (*Football Freestyle, Os Loopers, Tripulação D'Browns, Ouro Free Dancers*) e Workshops de **FitDance** (**Isadora Mendes**) e **Breaking** (**RafaBreak**) (`2020/acervo-06-B6850-yhjW0.jpg`, `2020/organizacao.jpg`).
  - **2º Momento (Tarde):** **DJ Pytter** no comando, batalhas de Breaking 1vs1, 2vs2, All Style Dance (1vs1) e batalhas de rima (Cypher de MC's) (`2020/acervo-04-B679b7DB5N-.jpg`, `2020/acervo-08-B6-odJrB8m9.jpg`, `2020/breaking2vs2.jpg`).
  - **3º Momento (Encerramento na Praça):** Finalização à noite na praça reunindo participantes do Rap, All Style Dance e Breaking (`2020/rap4.jpg`).
R3: Renderizar **Seção 3 — Campeões & Pódio Oficial (2020)** via `PodiumGrid` com as 3 modalidades:
  - **Breaking 1vs1:** 1º Bboy RafaBreak, 2º Bboy Borracha, 3º Bboy Black.
  - **Breaking 2vs2:** 1º Bboy Caranguejo & Bboy Dinoloko (Aílon Silva), 2º Bboy Chaverico & Bboy Junior GS, 3º Bboy Ciel & Bboy Vertin.
  - **All Style Dance:** 1º Vertin, 2º Jonas Loopers, 3º Bboy Garça.
R4: Renderizar **Seção 4 — Relíquia do Acervo: Cartaz Oficial & Programação Completa (2020)** via `PosterRelicSection` (após o pódio e antes do gancho para a Próxima Edição):
  - Os 2 pôsteres clicáveis no Lightbox: `2020/cartaz-2020.jpg` (`https://www.instagram.com/p/B5AWis8BbKE/`) e `2020/programacao-2020.jpg` (`https://www.instagram.com/p/B5EioIqBsDQ/`).
  - Grade horária oficial textual de `08h00` a `17h00` (9 itens exatos conforme artefato).
  - `DJ Oficial`: **DJ Pytter** | `Apoio Institucional`: **Prefeitura Municipal de Ouro Branco** (inscrições gratuitas).
  - `Jurados` **corrigidos**: apenas **Junior GS**, **RafaBreak**, **Chaverico** e **Borracha**.
  - **CORREÇÃO OBRIGATÓRIA:** **NÃO listar** `Alfinete` nem `Dinho DB` em nenhum texto, legenda ou `alt`.
R5: Exibir galeria completa com as **30 fotos reais** de 2020 (incluindo cartaz, programação e `acervo-01` a `acervo-09`), ocultando filtro de tipo (0 vídeos) e mantendo filtro por tema/modalidade + `MediaLightbox`.
R6: Exibir navegação entre anos com link para `/historia/2019` e gancho/link inferior para `/historia/proxima-edicao` (sem inventar data da 5ª edição) e atalhos rápidos (`História`, `Pódio`, `Cartaz & Prog.`, `Galeria`).
R7: Atualizar `frontend/src/content/editions/2020.json` com `photoCount: 30`, `videoCount: 0`, `storyStatus: "historia_completa"`, `eventDate: "04 de janeiro de 2020"`, `eventLocation` e `nextEditionHook`.

## Exemplo (User stories)
E1: Dado um visitante no celular acessando `/historia/2020` Quando navega pela seção Cartaz & Programação Então lê facilmente a grade das 08h00 às 17h00 e pode tocar em cada pôster para ampliar em tela cheia no Lightbox.
E2: Dado um visitante verificando a bancada de jurados de 2020 Quando consulta a ficha oficial Então encontra apenas Junior GS, RafaBreak, Chaverico e Borracha (sem Alfinete e sem Dinho DB).

## Invariantes (o que nunca pode quebrar)
I1: **ZERO ocorrência de `"Alfinete"` ou `"Dinho DB"`** (case-insensitive) em qualquer parte do HTML renderizado de `/historia/2020`.
I2: ZERO `<video>` e ZERO `<iframe>` no HTML estático inicial.
I3: ZERO `bg-lambe`, ZERO cores hex hardcoded e ZERO atributo `style=` inline.
I4: Alvos táteis mínimos `min-h-12` (>= 48px) e responsividade mobile-first 360px–430px.

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1, R2, I2):** Teste em `frontend/src/pages/historia/__tests__/2020.spec.ts` validando 1 `<h1>`, data `04 de janeiro de 2020`, DJ Pytter e os 3 momentos (workshops Isadora Mendes + RafaBreak, batalhas + All Style + rimas, encerramento na praça).
- [x] **T2 (Ref: R3, E1):** Teste validando os 3 pódios completos (Breaking 1vs1, Breaking 2vs2, All Style Dance) no `PodiumGrid`.
- [x] **T3 (Ref: R4, R5, R6, E2, I1, I2, I3, I4):** Teste validando `cartaz-2020.jpg` + `programacao-2020.jpg`, horários 08h00–17h00, Prefeitura Municipal de Ouro Branco, jurados Junior GS/RafaBreak/Chaverico/Borracha, **assert explícito de ausência de `/alfinete|dinho\s*db/i` no HTML**, 30 fotos na galeria com filtro por tema, links 2019 e `/historia/proxima-edicao`, zero `<video>`/`bg-lambe`/hex/`style=`.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Mencionar Alfinete ou Dinho DB na página renderizada.
- Inventar datas ou conteúdo da Próxima Edição.
- Modificar `gallery.json` ou páginas de outros anos.
