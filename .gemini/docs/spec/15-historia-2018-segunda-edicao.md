# SPEC: História Completa da 2ª Edição (2018) v1.0

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `15-historia-2018-segunda-edicao.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 6 (Histórias Completas por Edição)` |
| **Dependências** | `SPEC 04`, `SPEC 06`, `SPEC 08`, `SPEC 10`, `SPEC 12`, `SPEC 13` |
| **Branch sugerida** | `feature/spec-14-17-historias-edicoes` |
| **Arquivos-alvo** | `frontend/src/content/editions/2018.json`, `frontend/src/pages/historia/2018.astro`, `frontend/src/pages/historia/__tests__/2018.spec.ts` |

## Objetivo: Entregar a página dedicada `/historia/2018` com playlist da 1ª Meet Up de Free Step, narrativa em 3 momentos (com 2 vídeos locais de Breaking sob demanda), campeões registrados, seção do cartaz oficial + 10 apoiadores locais e galeria completa de 8 registros.

## Entidades
- Edition2018 { year: 2018!, ordinal: "2ª Edição"!, eventDate: "Agosto de 2018"!, eventLocation: "Quadra Poliesportiva de Ouro Branco — Ouro Branco, AL"!, subtitle: "Início das batalhas de Breaking, cyphers e da 1ª Meet Up de Free Step da Ouro Free Dancers"!, storyStatus: "historia_completa"!, photoCount: 6!, videoCount: 2!, coverImage: "../../assets/media/2018/freestep1.jpg"! }
- MeetUpPlaylist { platform: "YouTube"!, playlistId: "PLYfD2v0csARw"!, youtubeUrl: "https://youtube.com/playlist?list=PLYfD2v0csARw&si=1CAu_Zu763GjxVEv"!, posterImage: "2018/freestep1.jpg"! }
- ChampionRecord2018 { freeStep: "Devanio Soares"!, breaking1vs1: "João Elmir"! }
- Supporter2018 { name: string! } // Exatamente 10 apoiadores locais nominais

## Pré-condições
PC1: Artefato `.gemini/docs/artefacts/2018.md` aprovado com `status: "pronta_para_site"`.
PC2: 6 fotos em `frontend/src/assets/media/2018/` (incluindo `cartaz-2018.jpg`) e 2 vídeos MP4 em `frontend/public/media/2018/` catalogados em `gallery.json`.
PC3: Componentes compartilhados em `frontend/src/components/historia/` e `VideoFacade.astro` disponíveis.

## Regras
R1: A página `/historia/2018` deve renderizar dentro de `EditionShell` com único `<h1>` (`2º Encontro Cultural de Ouro Branco`), data `Agosto de 2018`, local `Quadra Poliesportiva de Ouro Branco — Ouro Branco, AL`, subtítulo oficial exato, highlights e botão `Compartilhar edição`.
R2: Destacar a playlist oficial da 1ª Meet Up de Free Step (`playlistId="PLYfD2v0csARw"`, `https://youtube.com/playlist?list=PLYfD2v0csARw&si=1CAu_Zu763GjxVEv`) via `YouTubeFacade` com **zero `<iframe>` no HTML inicial** e link externo acessível.
R3: Renderizar os **3 momentos cronológicos do dia** via `StoryChapterCard`:
  - **1º Momento (Manhã):** 1ª Meet Up de Free Step de Ouro Branco - AL com 8 participantes e vitória de **Devanio Soares** (`2018/freestep.jpg`).
  - **2º Momento (Tarde):** Batalhas de Breaking 1vs1 (vitória de **João Elmir**) e Kids + primeiros B-Boys visitantes de **Inhapi (AL)** e **Pernambuco**, embutindo os 2 vídeos locais (`battle-breaking-1vs1.mp4` e `battle-breaking-1vs1-1.mp4`) via `VideoFacade` em `[data-story-media]` (zero `<video>` no HTML inicial).
  - **3º Momento (Encerramento):** Cypher insana reunindo duas equipes e demais participantes (`2018/breaking.jpg`).
R4: Exibir destaque claro dos campeões de 2018: **Devanio Soares** (Free Step) e **João Elmir** (Breaking 1vs1).
R5: Posicionar a **Seção 04 — Relíquia do Acervo: Cartaz Oficial & Apoio Local** (`PosterRelicSection`) **após** a narrativa/campeões e **imediatamente antes** do gancho para 2019:
  - Cartaz `2018/cartaz-2018.jpg` clicável para Lightbox (`instagramUrl`: `https://www.instagram.com/p/Bswjpv_BRtp/`).
  - Informações: programação 9h às 17h, entrada gratuita, modalidades (Breaking B-Boys, Batalha Kids, Football Freestyle, Free Step).
  - 5 jurados: **Bboy Paulinho** (TSB-Crew / Arcoverde - PE), **Bboy Cicero** (Fênix Flava Crew / Inhapi - AL), **Deeh Soares** (Free Step / Ouro Branco - AL), **Vitor Hugo** (Free Step / Ouro Branco - AL) e **Ciel** (FT-Freestyle / Inhapi - AL).
  - Todos os **10 apoiadores locais em chips tipográficos limpos**: `Extilo Extremo`, `Ouro Mercado`, `Mercado São Luiz`, `GG-Construções`, `Lanchonete Doce Delícia`, `Dário Frutas e Verduras`, `Aky-Games`, `Denis Cabeleireiro`, `Brandão Supermercado`, `Mercadinho Compre Bem`, com nota valorizando o apoio comunitário para incentivar futuros apoiadores.
R6: Exibir galeria completa com **8 registros** (6 fotos + 2 vídeos), filtro de tipo ativo (`Tudo / Fotos / Vídeos`), navegação entre anos (com links para `/historia/2017` e `/historia/2019`) e atalhos rápidos (`História`, `Playlist`, `Campeões`, `Cartaz & Apoio`, `Galeria`).
R7: Atualizar `frontend/src/content/editions/2018.json` com `photoCount: 6`, `videoCount: 2`, `storyStatus: "historia_completa"`, `eventDate`, `eventLocation` e `nextEditionHook`.

## Exemplo (User stories)
E1: Dado um visitante ou potencial apoiador no celular acessando `/historia/2018` Quando lê os 3 momentos e chega à Seção 04 Então vê o cartaz original ampliável no Lightbox e o nome dos 10 comércios que apoiaram o evento gratuito.
E2: Dado um visitante no 2º momento (Tarde) Quando toca em um dos 2 cards de vídeo de Breaking 1vs1 Então o vídeo MP4 abre apenas sob demanda no Lightbox sem carregar buffer no HTML inicial.

## Invariantes (o que nunca pode quebrar)
I1: ZERO `<video>` e ZERO `<iframe>` no HTML estático inicial.
I2: Todos os 10 nomes de apoiadores locais presentes e fiéis ao cartaz de 2018 (sem logotipos de baixa resolução nem patrocinadores fictícios).
I3: ZERO `bg-lambe`, ZERO cores hex hardcoded e ZERO atributo `style=` inline.
I4: Alvos táteis mínimos `min-h-12` (>= 48px) e responsividade mobile-first 360px–430px.

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1, R2, I1):** Teste em `frontend/src/pages/historia/__tests__/2018.spec.ts` validando 1 `<h1>`, playlist `PLYfD2v0csARw` sem `<iframe>` inicial e subtítulo oficial exato.
- [x] **T2 (Ref: R3, R4, E2, I1):** Teste validando os 3 momentos em ordem, campeões Devanio Soares e João Elmir, e 2 `VideoFacade` embutidos no 2º momento sem `<video>` inicial.
- [x] **T3 (Ref: R5, R6, E1, I2, I3, I4):** Teste validando Seção 04 com `cartaz-2018.jpg`, 5 jurados e os 10 apoiadores nominais posicionada antes do gancho para 2019, 8 itens na galeria com filtro de tipo, links 2017/2019, zero `bg-lambe`/hex/`style=`.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Inventar logos ou valores de patrocínio para os 10 apoiadores.
- Modificar `gallery.json` ou páginas de outros anos.
