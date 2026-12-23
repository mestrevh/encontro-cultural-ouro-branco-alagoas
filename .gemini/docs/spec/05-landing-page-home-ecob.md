# SPEC: Landing Page / Home de Alto Impacto ECOB (8 Dobras) v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `05-landing-page-home-ecob.md` |
| **Status** | `Pronta para TDD` |
| **Onda / Prioridade** | `Onda 2 (Core & Conteúdo)` |
| **Dependências** | `SPEC 02`, `SPEC 03`, `SPEC 04` |
| **Branch sugerida** | `feature/spec-05-landing-home` |
| **Arquivos-alvo** | `frontend/src/pages/index.astro`, `frontend/src/sections/HeroSection.astro`, `frontend/src/sections/ManifestoSection.astro`, `frontend/src/sections/ModalitiesBentoSection.astro`, `frontend/src/sections/ArchivePreviewSection.astro`, `frontend/src/sections/ScheduleHighlightSection.astro`, `frontend/src/sections/PracticalInfoSection.astro`, `frontend/src/sections/CommunityCtaSection.astro`, `frontend/src/components/media/VideoFacade.astro`, `frontend/src/pages/__tests__/index.spec.ts`, `frontend/src/sections/__tests__/*.spec.ts` |

## Objetivo: Construir a nova página inicial (`/`) do ECOB em 8 dobras editoriais de alto impacto visual ("Sertão Encontra a Rua"), 100% alimentada por mídias e dados reais de 2017–2020 e zero botões ou promessas falsas.

## Entidades
- HomeSectionOrder { 1: 'HeroSection', 2: 'TickerMarquee', 3: 'ManifestoSection', 4: 'ModalitiesBentoSection', 5: 'ArchivePreviewSection', 6: 'ScheduleHighlightSection (Papel Lambe-Lambe)', 7: 'PracticalInfoSection', 8: 'CommunityCtaSection' }
- VideoFacadeProps { id: string!, videoSrc: string!, posterImage: ImageMetadata!, title: string!, alt: string!, year: number!, aspect?: '4/5' | '16/9' | 'square', href?: string }
- RealMetric { value: string!, label: string! } (derivado dinamicamente das coleções reais: `4 Edições`, `2017–2020`, `57 Registros`, `Nordeste em Roda`)

## Pré-condições
PC1: `SPEC 02` (Design System), `SPEC 03` (`BaseLayout`, `Header`, `BottomNav`, `Footer`, `SeoHead`) e `SPEC 04` (Content Collections + 67 arquivos reais otimizados + `event-status.ts`) concluídas em `develop`.
PC2: A Home atual (`frontend/src/pages/index.astro`) usa `mock.ts`, botão morto "Garantir Ingresso", HTML inválido `<a><Button /></a>` e `style="animation-delay"` inline.

## Regras
R1: Se a Home (`/`) for renderizada -> DEVE compor exatamente as **8 dobras** em ordem narrativa, mantendo o ritmo visual aproximado de **75% superfícies escuras quentes (`asfalto`/`pedra`) e 25% superfície clara (`lambe`)**:
  1. **`HeroSection`** (`asfalto` + imagem real full-bleed do acervo otimizada via `<Picture fetchpriority="high" loading="eager" />` com overlay escuro de contraste >= 7:1): exibe `Badge` dinâmico lido de `event-status.ts` (ex: *"Acervo Vivo 2017–2020 • Próxima Edição em Preparação"*), `<h1>` em `Big Shoulders Display` ("ENCONTRO CULTURAL DE OURO BRANCO"), subtítulo autêntico (*"Breaking, Free Step e Cultura Hip Hop no coração do Sertão Alagoano"*) e dois CTAs funcionais com `Button href="..."` (CTA primário dinâmico do `eventStatus.ctaPrimary` -> `/acervo` ou inscrição real; CTA secundário -> `/batalhas`).
  2. **`TickerMarquee`** (`ouro` com tinta escura): faixa corrida em CSS puro destacando `"BREAKING 1VS1"`, `"BATALHAS 2VS2"`, `"BATALHA KIDS"`, `"FREE STEP"`, `"CYPHERS"`, `"OURO BRANCO - AL"`, `"SERTÃO NA RUA"`.
  3. **`ManifestoSection`** (`pedra` + bordas zine `1px`): manifesto autoral curto ("Sol de barro, piso de rua, batida no sertão") + **4 métricas reais calculadas das coleções** (número de edições documentadas, período `2017–2020`, total de registros do acervo e conexão regional do Nordeste).
  4. **`ModalitiesBentoSection`** (`asfalto`): **Bento Grid** responsivo (1 coluna empilhada no mobile, grid assimétrico em `md:`/`lg:`) exibindo as modalidades reais do ECOB (`Breaking 1vs1`, `Breaking 2vs2`, `Batalha Kids`, `Free Step`, `Cyphers`) com fotos reais do acervo (`object-cover object-top`), badges em `JetBrains Mono` e links diretos para `/batalhas#<slug>`.
  5. **`ArchivePreviewSection`** (`pedra`): prévia curada do **Arquivo Vivo** exibindo 4–6 destaques mistos (fotos reais com `<Picture />` + pelo menos 1 vídeo real via `VideoFacade.astro` sem baixar o `.mp4` no load), pills rápidas por ano (`2017`, `2018`, `2019`, `2020` linkando para `/acervo/<ano>`) e CTA `"Explorar todo o Arquivo Vivo (57 registros)"` -> `/acervo`.
  6. **`ScheduleHighlightSection`** (`lambe` — **bloco claro Papel Lambe-Lambe, 25% da página**): usa `text-tinta` e acento `barro-escuro` (contraste AA/AAA); lê `event-status.ts` para exibir ou o roteiro típico/preparação da próxima edição (`acervo_preparacao`) ou a programação confirmada (`edicao_anunciada`), com CTA direto para `/programacao`.
  7. **`PracticalInfoSection`** (`asfalto`): cards rápidos de informações práticas — Onde acontece (**Ouro Branco - Alagoas, Sertão Alagoano**), Acesso gratuito/comunitário, Código da Roda (respeito, espaço aberto para crianças e famílias) e link para `/programacao#como-chegar` e `/programacao#faq`.
  8. **`CommunityCtaSection`** (`pedra` + destaque `ouro`/`terracota`): chamada final para conhecer a história completa (`/sobre`), acompanhar os registros e apoiar/fortalecer a cultura Hip Hop no interior de Alagoas.
R2: Se `VideoFacade.astro` for renderizado na Home -> DEVE exibir exclusivamente a imagem `posterImage` otimizada (`<Picture />`), selo de duração/tipo `"VÍDEO"` e botão/link de reprodução acessível (`aria-label="Assistir vídeo: <título>"`) — NUNCA emitir tag `<video autoplay>` nem baixar arquivos `.mp4` durante o carregamento inicial da Home.
R3: Se a Home for carregada em viewport mobile (`360px–430px`, prioridade máxima do público-alvo) -> DEVE seguir **Mobile-First estrito**: layout base em coluna única com CTAs empilhados `w-full sm:w-auto` e altura mínima `48px` (`min-h-12`), tipografia fluida sem quebra agressiva, imagem do Hero com `loading="eager"` e `fetchpriority="high"`, todas as imagens abaixo da dobra com `loading="lazy"` e `decoding="async"`, e zero overflow horizontal (`overflow-x-clip`).
R4: Se `event-status.ts` alternar de `acervo_preparacao` para `edicao_anunciada` -> o `HeroSection` e o `ScheduleHighlightSection` DEVEM refletir automaticamente o novo badge, headline, data e CTA sem necessidade de alterar o código da Home.

## Exemplo (User stories)
E1: Dado um visitante abrindo `/` pela primeira vez no celular em 4G Quando a página carrega Então vê imediatamente o Hero com foto real do ECOB, o status honesto da edição, zero vídeos `.mp4` baixados em segundo plano e consegue ir direto para `/acervo` ou `/batalhas` com um toque.
E2: Dado um visitante rolando a Home completa Quando passa pela seção de Programação/Status Então experimenta a quebra editorial para a superfície clara **Papel Lambe-Lambe** com legibilidade perfeita e sem perder a identidade do sertão/rua.
E3: Dado um usuário de leitor de tela navegando por landmarks e headings em `/` Quando lista os títulos Então encontra exatamente **um `<h1>`** no Hero e hierarquia semântica correta (`<h2>` por dobra, `<h3>` por card).

## Invariantes (o que nunca pode quebrar)
I1: Exatamente UM elemento `<h1>` na página `/`.
I2: ZERO botões mortos (nenhum `"Garantir Ingresso"`, `"Comprar Ingressos"` ou `<button>` sem ação funcional na Home).
I3: ZERO `<video>` baixando `.mp4` no carregamento inicial da Home (`preload="none"` ou facade pura com link/ação).
I4: ZERO atributo `style="..."` inline (especialmente `style="animation-delay"` legado) em qualquer seção da Home.
I5: ZERO dados fictícios ou URLs `unsplash.com` renderizados no HTML final da Home.

## Plano TDD & Critérios de Aceite
- [ ] **T1 (Ref: R1, E3, I1, I2, I4, I5):** Reescrever `frontend/src/pages/__tests__/index.spec.ts` com `renderAstro(IndexPage)` verificando: exatamente 1 `<h1>`, presença das 8 dobras, ausência de `"Garantir Ingresso"` / `"Forró"` / `"unsplash.com"`, ausência de atributo `style=` inline e todos os CTAs sendo links reais (`getAllByRole('link')` com `href` não-vazio e diferente de `#`).
- [ ] **T2 (Ref: R2, I3):** Teste em `frontend/src/components/media/__tests__/VideoFacade.spec.ts` verificando renderização da imagem poster com `alt`, badge de vídeo, botão/link acessível e ausência de download de `<video autoplay>`.
- [ ] **T3 (Ref: R1, R4):** Teste em `frontend/src/sections/__tests__/HeroSection.spec.ts` validando renderização correta tanto para `state: 'acervo_preparacao'` quanto para `state: 'edicao_anunciada'`.
- [ ] **T4 (Ref: R1):** Teste em `frontend/src/sections/__tests__/ModalitiesBentoSection.spec.ts` validando presença das 5 modalidades (`Breaking 1vs1`, `Breaking 2vs2`, `Batalha Kids`, `Free Step`, `Cyphers`) e links `/batalhas#<slug>`.
- [ ] **T5 (Ref: R1):** Teste em `frontend/src/sections/__tests__/ArchivePreviewSection.spec.ts` validando links diretos para os 4 anos (`/acervo/2017`, `/acervo/2018`, `/acervo/2019`, `/acervo/2020`) e CTA para `/acervo`.
- [ ] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Implementar o Lightbox interativo completo e a grade filtrável de todos os 57 itens (responsabilidade da `SPEC 06` em `/acervo`).
- Construir as páginas completas `/batalhas`, `/programacao` e `/sobre` (responsabilidade da `SPEC 07`).
- Integrar formulário de inscrição com backend ou pagamento de ingressos (o ECOB é evento cultural comunitário; quando houver inscrição externa, o CTA aponta para link externo oficial).
