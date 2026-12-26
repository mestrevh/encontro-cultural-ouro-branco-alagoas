# SPEC: História Completa da 1ª Edição (2017) v1.0

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `14-historia-2017-primeira-edicao.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 6 (Histórias Completas por Edição)` |
| **Dependências** | `SPEC 04`, `SPEC 06`, `SPEC 08`, `SPEC 10`, `SPEC 12`, `SPEC 13` |
| **Branch sugerida** | `feature/spec-14-17-historias-edicoes` |
| **Arquivos-alvo** | `frontend/src/content/editions/2017.json`, `frontend/src/pages/historia/2017.astro`, `frontend/src/pages/historia/__tests__/2017.spec.ts` |

## Objetivo: Entregar a página dedicada `/historia/2017` com narrativa cronológica completa em 3 momentos, vídeo oficial de apresentação via facade (zero `<iframe>` inicial), galeria de 16 fotos filtráveis por tema e navegação mobile-first acessível 100% Dark Street.

## Entidades
- Edition2017 { year: 2017!, ordinal: "1ª Edição"!, eventDate: "Agosto de 2017"!, eventLocation: "Quadra Poliesportiva de Ouro Branco — Ouro Branco, AL"!, subtitle: "O início do encontro das culturas esquecidas no Sertão Alagoano"!, storyStatus: "historia_completa"!, photoCount: 16!, videoCount: 0!, coverImage: "../../assets/media/2017/evento.jpg"! }
- PresentationVideo { platform: "YouTube"!, videoId: "XNHV3nAFTew"!, youtubeUrl: "https://youtu.be/XNHV3nAFTew?si=_trWpjO7DswRxQ3I"!, posterImage: "2017/principal.jpg"! }
- StoryMoment2017 { stepLabel: string!, title: string!, paragraphs: string[]!, photoAsset: string!, caption: string! }

## Pré-condições
PC1: Artefato `.gemini/docs/artefacts/2017.md` aprovado com `status: "pronta_para_site"`.
PC2: 16 fotos reais da edição presentes em `frontend/src/assets/media/2017/` e catalogadas em `frontend/src/content/gallery/gallery.json`.
PC3: Componentes editoriais compartilhados disponíveis em `frontend/src/components/historia/` (`EditionShell`, `StoryChapterCard`, `YouTubeFacade`) e `youtube-facade.ts`.

## Regras
R1: A página `/historia/2017` deve renderizar dentro de `EditionShell` com `heroMediaMode="custom"`, mantendo único `<h1>` (`1º Encontro Cultural de Ouro Branco`), data `Agosto de 2017`, local `Quadra Poliesportiva de Ouro Branco — Ouro Branco, AL`, subtítulo oficial, resumo fiel, highlights e botão `Compartilhar edição` com região `role="status"` sempre montada.
R2: O vídeo de apresentação oficial (`https://youtu.be/XNHV3nAFTew?si=_trWpjO7DswRxQ3I`, `videoId="XNHV3nAFTew"`) deve ocupar o slot `hero-media` no topo da página usando `YouTubeFacade` com poster local `2017/principal.jpg`, **zero `<iframe>` no HTML estático inicial** e link externo acessível (`target="_blank" rel="noopener noreferrer"` + sr-only `(abre em nova aba)`).
R3: A narrativa deve seguir estritamente a ordem cronológica dos **3 momentos** via `StoryChapterCard`:
  - **1º Momento:** Como tudo começou — contato de Junior GS com a equipe Ouro Free Dancers para apresentar Free Step, Breaking, BMX e Futebol Freestyle (`2017/evento.jpg`).
  - **2º Momento:** Divulgação estratégica nas escolas do município de Ouro Branco - AL (`2017/organizacao2.jpg`).
  - **3º Momento:** Sucesso do encontro e consolidação da conexão Free Step + Breaking (`2017/principal.jpg`).
R4: **NÃO exibir** seção de pódio, tabela de resultados ou ficha técnica vazia (removida explicitamente pelo usuário).
R5: Exibir a galeria completa com as **16 fotos** reais de 2017, ocultando o filtro de tipo (0 vídeos) e mantendo filtro por tema/modalidade + `MediaLightbox` + fotos dos momentos clicáveis via `data-story-media`.
R6: Exibir navegação superior por ano (`2017` com `aria-current="page"`, `2018`, `2019`, `2020`, `Próxima Edição`), atalhos rápidos de leitura (`História`, `Galeria`) e gancho/link inferior para `/historia/2018` (sem link inválido para 2016).
R7: Atualizar `frontend/src/content/editions/2017.json` com `storyStatus: "historia_completa"`, `eventDate`, `eventLocation`, `nextEditionHook`, `photoCount: 16`, `videoCount: 0` e narrativa fiel.

## Exemplo (User stories)
E1: Dado um visitante no celular acessando `/historia/2017` Quando toca no botão do vídeo de apresentação ou no link do YouTube Então o player é carregado apenas sob demanda sem pesar o carregamento inicial em 4G.
E2: Dado um visitante lendo a história de 2017 Quando rola pelos 3 momentos Então acompanha a origem (Junior GS + Ouro Free Dancers), a divulgação nas escolas e a consolidação de Free Step + Breaking, podendo ampliar qualquer foto no Lightbox e avançar para 2018.

## Invariantes (o que nunca pode quebrar)
I1: ZERO `<iframe>` e ZERO `<video>` no HTML estático inicial.
I2: ZERO `bg-lambe`, ZERO cores hex hardcoded e ZERO atributo `style=` inline (100% Dark Street).
I3: Alvos táteis mínimos `min-h-12` (>= 48px) em links, filtros, atalhos e botões de mídia; zero overflow horizontal em 360px–430px.
I4: Ausência total de pódio/tabela de resultados vazia em `/historia/2017`.

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1, R2, I1):** Teste em `frontend/src/pages/historia/__tests__/2017.spec.ts` validando 1 `<h1>`, data/local/subtítulo oficiais, `YouTubeFacade` com `videoId="XNHV3nAFTew"` e zero `<iframe>` inicial.
- [x] **T2 (Ref: R3, R4, E2, I4):** Teste validando os 3 momentos na ordem correta (Junior GS + Ouro Free Dancers, escolas, Free Step + Breaking) e ausência de seção de pódio/tabela vazia.
- [x] **T3 (Ref: R5, R6, I2, I3):** Teste validando 16 itens na galeria, filtro por tema (sem filtro de tipo), link para `/historia/2018` (sem 2016), zero `<video>`, zero `bg-lambe`, zero `style=`, zero hex hardcoded.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Criar seção de pódio ou tabela de resultados para 2017.
- Modificar `frontend/src/content/gallery/gallery.json` ou páginas de outros anos.
- Embutir `<iframe>` do YouTube carregado automaticamente no HTML inicial.
