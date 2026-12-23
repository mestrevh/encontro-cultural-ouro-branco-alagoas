# SPEC: Arquivo Vivo Interativo (`/acervo` & `/acervo/[year]`), Filtros URL & Lightbox Acessível v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `06-arquivo-vivo-galeria-lightbox.md` |
| **Status** | `Pronta para TDD` |
| **Onda / Prioridade** | `Onda 3 (Experiência Completa)` |
| **Dependências** | `SPEC 02`, `SPEC 03`, `SPEC 04`, `VideoFacade` (`SPEC 05`) |
| **Branch sugerida** | `feature/spec-06-arquivo-vivo` |
| **Arquivos-alvo** | `frontend/src/pages/acervo/index.astro`, `frontend/src/pages/acervo/[year].astro`, `frontend/src/components/media/ArchiveFilters.astro`, `frontend/src/components/media/ArchiveGrid.astro`, `frontend/src/components/media/MediaLightbox.astro`, `frontend/src/lib/archive-filter.ts`, `frontend/src/lib/media-lightbox.ts`, `frontend/src/lib/web-share.ts`, `frontend/src/lib/__tests__/*.spec.ts`, `frontend/src/pages/acervo/__tests__/*.spec.ts` |

## Objetivo: Transformar os 57 registros históricos reais (43 fotos + 14 vídeos de 2017–2020) em um Arquivo Vivo mobile-first com filtros sincronizados na URL, carregamento preguiçoso real de vídeos MP4, Lightbox acessível e compartilhamento nativo.

## Entidades
- ArchiveFilterState { year: 'all' | '2017' | '2018' | '2019' | '2020'!, type: 'all' | 'image' | 'video'!, tag: string! ('all' ou tag válida como 'breaking', '1vs1', '2vs2', 'kids', 'cypher') }
- LightboxPayload { id: string!, type: 'image' | 'video'!, src: string!, posterSrc?: string, title: string!, alt: string!, year: number!, caption?: string, credits?: string, instagramUrl?: string }
- ShareResult { method: 'native' | 'clipboard' | 'unsupported'!, success: boolean! }

## Pré-condições
PC1: `SPEC 02`, `SPEC 03` e `SPEC 04` concluídas em `develop` (coleções `editions` e `gallery` com 43 fotos otimizadas e 14 vídeos MP4 + 14 posters WebP).
PC2: `VideoFacade.astro` disponível (da `SPEC 05`, ou criado junto caso `SPEC 06` rode em paralelo após `SPEC 04`).

## Regras
R1: Se o usuário acessar `/acervo` -> DEVE exibir todos os 57 registros ordenados por edição (mais recente primeiro: `2020`, `2019`, `2018`, `2017`) e controles de filtro acessíveis por **Edição/Ano**, **Tipo** (`Tudo`, `Fotos`, `Vídeos`) e **Tema/Modalidade** (`Todos`, `Breaking`, `1vs1`, `2vs2`, `Kids`, `Cypher`).
R2: Se o usuário acessar `/acervo/[year]` (`2017`, `2018`, `2019`, `2020` gerados via `getStaticPaths`) -> DEVE renderizar página dedicada daquela edição com narrativa histórica autêntica, contagem real de fotos e vídeos, navegação entre edições (anterior/próxima), filtros internos (`Tudo`/`Fotos`/`Vídeos`) e SEO específico da edição (`title`, `description`, `og:image` usando `coverImage` da edição).
R3: Se o usuário interagir com os filtros em `/acervo` -> `frontend/src/lib/archive-filter.ts` DEVE:
  - Estilizar os chips em barra horizontal mobile com `overflow-x-auto snap-x snap-mandatory` e alvos táteis `>= 44px`.
  - Atualizar a visibilidade dos itens instantaneamente no cliente (zero reload) e sincronizar a URL via `history.replaceState` (`?ano=2019&tipo=video&tema=cypher`, omitindo parâmetros com valor `'all'`).
  - Ler os query params ao carregar a página (ou após transição `astro:page-load`) para permitir compartilhamento de filtros profundos (ex: `/acervo?ano=2019&tipo=video`).
  - Atualizar um contador acessível com `aria-live="polite"` (ex: `"Exibindo 12 de 57 registros"`) e exibir estado vazio amigável com botão `"Limpar filtros"` caso a combinação retorne `0` itens.
R4: Se os cards da grade forem renderizados -> fotos DEVEM usar `<Picture formats={['avif', 'webp']} loading="lazy" decoding="async" />` com `object-cover object-top` (ou focal seguro para não cortar cabeças/movimentos); vídeos DEVEM usar `VideoFacade.astro` (`posterImage` otimizado + ícone Play + badge `"VÍDEO"`), **jamais** injetando `<video>` na grade.
R5: Se o usuário clicar/acionar qualquer item da grade -> `MediaLightbox.astro` (`<dialog aria-modal="true" aria-labelledby="...">`) gerenciado por `frontend/src/lib/media-lightbox.ts` DEVE abrir exibindo:
  - Para **foto**: imagem em alta resolução, título, ano, legenda original (quando houver), créditos e link opcional para o post original do Instagram (`target="_blank" rel="noopener noreferrer"`).
  - Para **vídeo**: criar/atribuir `<video controls playsinline preload="metadata" poster="...">` com `src` do MP4 **somente no momento da abertura do Lightbox**.
  - Controles de **Anterior** (`ArrowLeft`), **Próximo** (`ArrowRight`), **Fechar** (`Escape` ou clique no backdrop), suporte a swipe horizontal em telas touch e foco preso/restaurado ao card gatilho ao fechar.
R6: Se o Lightbox for fechado ou trocar de um vídeo para outro item (ou durante `astro:before-swap`) -> `media-lightbox.ts` DEVE pausar o vídeo, remover o atributo `src` (`video.removeAttribute('src')`) e chamar `video.load()` para liberar imediatamente o buffer de memória em dispositivos Android.
R7: Se o usuário acionar o botão `"Compartilhar"` no Lightbox ou no cabeçalho da edição -> `frontend/src/lib/web-share.ts` DEVE invocar `navigator.share({ title, text, url })` quando disponível; caso indisponível, copiar a URL via `navigator.clipboard.writeText(url)` e anunciar feedback visual + acessível (`role="status"` / `aria-live="polite"`, ex: `"Link copiado!"`).

## Exemplo (User stories)
E1: Dado um visitante abrindo `/acervo?ano=2019&tipo=video` Quando a página inicializa Então apenas os **12 vídeos de 2019** ficam visíveis, o chip `2019` e o chip `Vídeos` aparecem com `aria-pressed="true"`, e o contador anuncia `"Exibindo 12 de 57 registros"`.
E2: Dado um visitante filtrando `ano=2017` + `tipo=video` (2017 só tem fotos) Quando o filtro aplica Então aparece o estado vazio `"Nenhum registro encontrado para este filtro"` com botão `"Limpar filtros"` que restaura todos os 57 itens.
E3: Dado um visitante clicando em um vídeo de 2019 no celular Quando o Lightbox abre Então o MP4 começa a carregar sob demanda; ao fechar o Lightbox (botão X ou `Escape`), o vídeo para instantaneamente, limpa seu `src` e o foco retorna ao botão do card original.
E4: Dado um visitante clicando em `"Compartilhar"` em um desktop sem `navigator.share` Quando o clique ocorre Então a URL filtrada/do item é copiada para a área de transferência e um toast acessível confirma `"Link copiado!"`.

## Invariantes (o que nunca pode quebrar)
I1: ZERO tags `<video>` com atributo `src` preenchido no HTML estático inicial de `/acervo` ou `/acervo/[year]` (economia crítica de banda em 4G).
I2: Ao fechar o Lightbox ou navegar via `ClientRouter` (`astro:before-swap`), nenhum `<video>` pode continuar tocando áudio ou retendo `src` em memória.
I3: Todas as 4 rotas estáticas `/acervo/2017`, `/acervo/2018`, `/acervo/2019` e `/acervo/2020` DEVEM ser geradas no build em `./dist/acervo/<ano>/index.html`.
I4: A soma dos itens renderizados em `/acervo` DEVE corresponder exatamente aos 57 registros validados da coleção `gallery` (43 fotos + 14 vídeos).

## Plano TDD & Critérios de Aceite
- [ ] **T1 (Ref: R1, R3, E1, E2):** Testes unitários em `frontend/src/lib/__tests__/archive-filter.spec.ts` (ambiente `happy-dom`) validando filtragem combinada (`ano` + `tipo` + `tema`), leitura inicial de `window.location.search`, atualização via `history.replaceState`, contador `aria-live="polite"`, estado vazio e botão `"Limpar filtros"`.
- [ ] **T2 (Ref: R5, R6, E3, I2):** Testes unitários em `frontend/src/lib/__tests__/media-lightbox.spec.ts` validando abertura de foto, abertura de vídeo com atribuição tardia de `src`, navegação `ArrowRight`/`ArrowLeft`, fechamento com `Escape`, limpeza obrigatória (`pause()`, remoção de `src`, `load()`) ao fechar/trocar e restauração de foco.
- [ ] **T3 (Ref: R7, E4):** Testes unitários em `frontend/src/lib/__tests__/web-share.spec.ts` mockando `navigator.share` (sucesso e `AbortError` silencioso) e fallback para `navigator.clipboard.writeText` com anúncio no toast `role="status"`.
- [ ] **T4 (Ref: R1, R4, I1, I4):** Teste em `frontend/src/pages/acervo/__tests__/index.spec.ts` com `renderAstro()` validando os 57 itens, presença de `ArchiveFilters` + `MediaLightbox` e ausência de `<video src="...">` no HTML inicial.
- [ ] **T5 (Ref: R2, I3):** Teste em `frontend/src/pages/acervo/__tests__/year.spec.ts` validando `getStaticPaths()` retornando exatamente `[2017, 2018, 2019, 2020]` e renderização correta de `/acervo/2019` (15 itens: 3 fotos + 12 vídeos) e `/acervo/2017` (16 fotos).
- [ ] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros, páginas `/acervo/2017..2020` geradas em `./dist`).

## Fora do escopo
- Upload de novas fotos/vídeos pela interface web ou painel administrativo CMS.
- Comentários, curtidas com banco de dados ou autenticação de usuários.
- Integração com Instagram Graph API em runtime (todo o acervo é estático e curado no repositório).
