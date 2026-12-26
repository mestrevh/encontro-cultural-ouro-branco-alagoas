# SPEC: História Completa da 3ª Edição (2019) v1.0

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `16-historia-2019-terceira-edicao.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 6 (Histórias Completas por Edição)` |
| **Dependências** | `SPEC 04`, `SPEC 06`, `SPEC 08`, `SPEC 10`, `SPEC 12`, `SPEC 13` |
| **Branch sugerida** | `feature/spec-14-17-historias-edicoes` |
| **Arquivos-alvo** | `frontend/src/content/editions/2019.json`, `frontend/src/pages/historia/2019.astro`, `frontend/src/pages/historia/__tests__/2019.spec.ts` |

## Objetivo: Entregar a página dedicada `/historia/2019` (03/02/2019) com playlist de Free Step, narrativa em 3 momentos (com vídeos locais de Breaking e Cypher sob demanda), pódio oficial das 3 modalidades, cartaz oficial com bancada de jurados corrigida e galeria completa de 18 registros.

## Entidades
- Edition2019 { year: 2019!, ordinal: "3ª Edição"!, eventDate: "03 de fevereiro de 2019"!, eventLocation: "Quadra Poliesportiva de Ouro Branco — Ouro Branco, AL"!, subtitle: "Novos horizontes apareceram: conexões estaduais"!, storyStatus: "historia_completa"!, photoCount: 6!, videoCount: 12!, coverImage: "../../assets/media/2019/principal.jpg"! }
- MeetUpPlaylist2019 { platform: "YouTube"!, playlistId: "PLJKi6-29ROP0"!, youtubeUrl: "https://youtube.com/playlist?list=PLJKi6-29ROP0&si=juSSHZcOYTgPdOS6"!, posterImage: "2019/principal1.webp"! }
- Podium2019 { freeStep: [1, 2, 3]!, breaking1vs1: [1, 2, 3]!, breaking2vs2: [1, 2, 3]! }
- Judges2019 { breaking1vs1: ["Bboy Junior GS", "Bboy Chaverico", "Bboy Ciel"]!, freeStep: ["MR. VH (Mestre VH)"]!, breakingTeam: ["Bboy Clif", "Bboy Borracha", "Bboy Joedson"]! }

## Pré-condições
PC1: Artefato `.gemini/docs/artefacts/2019.md` aprovado com `status: "pronta_para_site"`.
PC2: 6 fotos em `frontend/src/assets/media/2019/` (incluindo `cartaz-2019.jpg`) e 12 vídeos MP4 em `frontend/public/media/2019/` catalogados em `gallery.json`.
PC3: Componentes compartilhados (`EditionShell`, `StoryChapterCard`, `YouTubeFacade`, `PodiumGrid`, `PosterRelicSection`) e `VideoFacade` disponíveis.

## Regras
R1: A página `/historia/2019` deve renderizar dentro de `EditionShell` com único `<h1>` (`3º Encontro Cultural de Ouro Branco`), data **`03 de fevereiro de 2019`**, local `Quadra Poliesportiva de Ouro Branco — Ouro Branco, AL`, subtítulo `Novos horizontes apareceram: conexões estaduais` e botão `Compartilhar edição`.
R2: Destacar a playlist oficial da Meet Up de Free Step 2019 (`playlistId="PLJKi6-29ROP0"`, `https://youtube.com/playlist?list=PLJKi6-29ROP0&si=juSSHZcOYTgPdOS6`) via `YouTubeFacade` com **zero `<iframe>` no HTML inicial** e link externo acessível.
R3: Renderizar os **3 momentos cronológicos** via `StoryChapterCard`:
  - **1º Momento (Manhã):** Free Step com a galera de Sergipe (mini campeonato vencido por Devanio Soares) e apresentação de Futebol Freestyle (`Wilas Freestyle`) (`2019/principal.jpg`).
  - **2º Momento (Tarde):** Batalhas de Breaking 1vs1 e 2vs2 com B-Boys de renome + cyphers espontâneas nas paradas, embutindo destaques em `VideoFacade` (1vs1, 2vs2 e cypher dentro de `[data-story-media]`, zero `<video>` no HTML inicial).
  - **3º Momento (Encerramento):** Apresentação da única representante do Rap no evento, premiada com troféu comemorativo (`2019/breaking.jpg`).
R4: Renderizar **Seção 3 — Campeões & Pódio Oficial (2019)** via `PodiumGrid` com as 3 modalidades:
  - **Free Step:** 1º Devanio Soares, 2º Mestre VH, 3º Aílon Silva.
  - **Breaking 1vs1:** 1º Bboy Clif, 2º Bboy Cobra, 3º Bboy Caranguejo.
  - **Breaking 2vs2:** 1º Bboy Ciel & Bboy Jeferson, 2º Bboy Chaverico & Bboy Junior GS, 3º Bboy Beat & Bboy Caranguejo.
R5: Renderizar **Seção 4 — Relíquia do Acervo: Cartaz Oficial do 3º ECOB (2019)** via `PosterRelicSection` (após o pódio e antes do gancho para 2020) com `2019/cartaz-2019.jpg` clicável no Lightbox (`instagramUrl`: `https://www.instagram.com/p/BswlcJihrMT/`), programação 9h–17h com entrada gratuita, atrações (`Wilas Freestyle`, `Matheus JG BMX`, `Cypher MC's`, `Racha Show Free Step`) e bancada de jurados **corrigida**:
  - Breaking 1vs1: `Bboy Junior GS`, `Bboy Chaverico`, `Bboy Ciel`.
  - Free Step: `MR. VH (Mestre VH)`.
  - Breaking (em equipe): **`Bboy Clif`**, `Bboy Borracha`, `Bboy Joedson`.
  - **CORREÇÃO OBRIGATÓRIA:** **NÃO listar** `Oz Tenório` / `Oz Tenorio` em nenhum texto, legenda ou `alt`.
R6: Exibir galeria completa com **18 registros** (6 fotos + 12 vídeos), filtro de tipo ativo (`Tudo / Fotos / Vídeos`), navegação entre anos (links para `/historia/2018` e `/historia/2020`) e atalhos rápidos (`História`, `Playlist`, `Pódio`, `Cartaz`, `Galeria`).
R7: Atualizar `frontend/src/content/editions/2019.json` com `photoCount: 6`, `videoCount: 12`, `storyStatus: "historia_completa"`, `eventDate: "03 de fevereiro de 2019"`, `eventLocation` e `nextEditionHook`.

## Exemplo (User stories)
E1: Dado um visitante consultando os campeões de 2019 no celular Quando rola até o Pódio Oficial Então visualiza os 3 pódios completos (Free Step, Breaking 1vs1, Breaking 2vs2) empilhados em 1 coluna legível.
E2: Dado um visitante lendo a ficha do cartaz oficial de 2019 Quando verifica a bancada de jurados Então encontra Bboy Clif listado corretamente no lugar de Oz Tenório.

## Invariantes (o que nunca pode quebrar)
I1: **ZERO ocorrência de `"Oz Tenório"` ou `"Oz Tenorio"`** (case-insensitive) em qualquer parte do HTML renderizado de `/historia/2019`.
I2: ZERO `<video>` e ZERO `<iframe>` no HTML estático inicial.
I3: ZERO `bg-lambe`, ZERO cores hex hardcoded e ZERO atributo `style=` inline.
I4: Alvos táteis mínimos `min-h-12` (>= 48px) e responsividade mobile-first 360px–430px.

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1, R2, I2):** Teste em `frontend/src/pages/historia/__tests__/2019.spec.ts` validando 1 `<h1>`, data `03 de fevereiro de 2019`, playlist `PLJKi6-29ROP0` e zero `<iframe>` inicial.
- [x] **T2 (Ref: R3, R4, E1, I2):** Teste validando os 3 momentos em ordem (com `VideoFacade` no 2º e única representante do Rap no 3º) e os 3 pódios completos no `PodiumGrid`.
- [x] **T3 (Ref: R5, R6, E2, I1, I3, I4):** Teste validando `cartaz-2019.jpg`, `Bboy Clif` como jurado, **assert explícito de ausência de `/oz\s+ten[oó]rio/i` no HTML**, 18 itens na galeria com filtro de tipo, links 2018/2020, zero `<video>`/`bg-lambe`/hex/`style=`.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Mencionar Oz Tenório na página renderizada.
- Modificar `gallery.json` ou páginas de outros anos.
