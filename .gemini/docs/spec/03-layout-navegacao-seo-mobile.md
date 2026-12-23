# SPEC: Layout Base, Navegação Mobile-First (Thumb-Zone), Footer Real & SEO/JSON-LD v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `03-layout-navegacao-seo-mobile.md` |
| **Status** | `Pronta para TDD` |
| **Onda / Prioridade** | `Onda 1 (Fundação)` |
| **Dependências** | `SPEC 01`, `SPEC 02` |
| **Branch sugerida** | `feature/spec-03-layout-nav-seo` |
| **Arquivos-alvo** | `frontend/src/data/site.ts`, `frontend/src/data/navigation.ts`, `frontend/src/components/layout/SeoHead.astro`, `frontend/src/components/layout/Header.astro`, `frontend/src/components/layout/BottomNav.astro`, `frontend/src/components/layout/Footer.astro`, `frontend/src/layouts/BaseLayout.astro`, `frontend/src/layouts/Layout.astro` (re-export/compatibilidade até Spec 05), `frontend/src/lib/mobile-drawer.ts`, `frontend/src/components/layout/__tests__/*.spec.ts`, `frontend/src/layouts/__tests__/*.spec.ts` |

## Objetivo: Construir o shell editorial mobile-first do ECOB com SEO completo (OpenGraph + JSON-LD `Event`/`Festival`), `ClientRouter`, Header enxuto com Drawer acessível, Bottom Bar fixa na zona do polegar e Footer 100% livre de links quebrados.

## Entidades
- SiteMetadata { name: string!, shortName: 'ECOB'!, city: 'Ouro Branco'!, state: 'AL'!, region: 'Sertão de Alagoas'!, defaultTitle: string!, defaultDescription: string!, defaultOgImage: string!, instagramUrl?: URL, email?: string }
- NavItem { label: string!, href: string!, icon?: 'home' | 'battle' | 'archive' | 'calendar' | 'info', showInHeader: boolean!, showInBottomNav: boolean! }
- SeoProps { title: string!, description?: string, ogImage?: string, canonicalPath?: string, noindex?: boolean, jsonLd?: Record<string, unknown> }
- BaseLayoutProps { title: string!, description?: string, ogImage?: string, canonicalPath?: string, noindex?: boolean, jsonLd?: Record<string, unknown> }

## Pré-condições
PC1: `SPEC 01` (Astro 7/Vite 8, `@/*`, `site`, `renderAstro()`) e `SPEC 02` (Design System "Sertão Encontra a Rua" + `Button` polimórfico) concluídas em `develop`.
PC2: O `Footer.astro` atual contém links 404 (`/termos`, `/privacidade`) e links `#` sem destino real; o `Header.astro` atual não gerencia ciclo de vida de `ClientRouter` nem oferece navegação na zona do polegar mobile.

## Regras
R1: Se `BaseLayout.astro` renderizar qualquer página -> DEVE incluir `<html lang="pt-BR">`, `SeoHead.astro`, `<ClientRouter />` (de `astro:transitions`), Skip Link (`<a href="#conteudo-principal">Pular para o conteúdo principal</a>`) como primeiro elemento focável do `<body>`, `Header.astro`, `<main id="conteudo-principal" tabindex="-1">`, `Footer.astro` e `BottomNav.astro`.
R2: Se `SeoHead.astro` renderizar `<head>` -> DEVE emitir `<title>`, `<meta name="description">`, `<link rel="canonical">`, tags OpenGraph (`og:title`, `og:description`, `og:type`, `og:url`, `og:image`, `og:locale="pt_BR"`), Twitter Card (`summary_large_image`) e `<script type="application/ld+json">` com schema `Festival` / `Event` (ou `Organization` + `Place` Ouro Branco, Alagoas, BR) sem dados fictícios de data caso não anunciados.
R3: Se `Header.astro` for exibido -> DEVE apresentar a marca **ECOB — Ouro Branco/AL** linkando para `/`, navegação principal (`Início`, `Batalhas`, `Acervo`, `Programação`, `Sobre`) em `md:`+, e botão de menu acessível (`aria-controls`, `aria-expanded`, `aria-label="Abrir menu"`) abrindo um Drawer mobile sem sobrepor a Bottom Bar.
R4: Se o Drawer mobile for aberto/fechado -> a lógica modular em `frontend/src/lib/mobile-drawer.ts` DEVE ser inicializada no evento `astro:page-load`, limpar listeners/estado em `astro:before-swap`, fechar ao pressionar `Escape` ou clicar em um link de navegação e restaurar o foco ao botão gatilho.
R5: Se o usuário estiver em viewport mobile (`< md`) -> `BottomNav.astro` (`<nav aria-label="Navegação rápida mobile">`) DEVE ficar fixa na base (`fixed bottom-0 inset-x-0 md:hidden`), respeitar `pb-[env(safe-area-inset-bottom)]`, conter exatamente **4 destinos** (`Início` -> `/`, `Batalhas` -> `/batalhas`, `Acervo` -> `/acervo`, `Info` -> `/programacao`), alvos táteis `>= 48px` (`min-h-12`) e marcar a rota ativa com `aria-current="page"`.
R6: Se `BaseLayout.astro` incluir `BottomNav.astro` em mobile -> o `<footer>` ou `<main>` DEVE possuir `pb-20 md:pb-0` para que o conteúdo final da página nunca fique encoberto pela barra inferior fixa.
R7: Se `Footer.astro` for renderizado -> DEVE conter identidade real do ECOB (Ouro Branco - Alagoas, cultura Hip Hop, Breaking & Free Step no Sertão) e navegação interna válida (`/`, `/batalhas`, `/acervo`, `/programacao`, `/sobre`). Redes sociais/WhatsApp oficiais são opcionais em `site.ts` e só são renderizados quando preenchidos com URL real verificada (decisão do organizador: sem handle/WhatsApp oficial por enquanto -> omitir ícones sociais genéricos em vez de inventar). PROIBIDO conter links `/termos`, `/privacidade`, `href="#"` ou texto "15ª Edição" / "Forró".
R7b: Se qualquer componente de shell (`BaseLayout`, `Header`, `BottomNav`, `Footer`) for renderizado em smartphone (`360px–430px`) -> DEVE operar estritamente em **Mobile-First** (zero overflow horizontal, botões e links touch-friendly `>= 48px`, `Header` compacto no topo e `BottomNav` fixa na zona do polegar).
R8: Se o item de navegação corresponder ao `Astro.url.pathname` atual (incluindo subrotas como `/acervo/2019` marcando `/acervo`) -> tanto `Header` quanto `BottomNav` DEVEM aplicar `aria-current="page"`.

## Exemplo (User stories)
E1: Dado um usuário navegando pelo teclado em `/` Quando pressiona `Tab` pela primeira vez Então o foco cai no Skip Link `"Pular para o conteúdo principal"` que aponta para `#conteudo-principal`.
E2: Dado um visitante em smartphone Android (375px) em `/acervo/2019` Quando visualiza a tela Então a Bottom Bar exibe `Início`, `Batalhas`, `Acervo` (com `aria-current="page"`) e `Info`, cada item com área tocável >= 48px.
E3: Dado o Drawer mobile aberto Quando o usuário pressiona a tecla `Escape` Então o drawer fecha, `aria-expanded` volta para `"false"` e o foco retorna ao botão de menu.
E4: Dado um crawler/WhatsApp compartilhando qualquer página do ECOB Quando lê o `<head>` Então encontra `og:title`, `og:description`, `og:image`, `canonical` absoluta e JSON-LD válido em JSON parseável.

## Invariantes (o que nunca pode quebrar)
I1: NENHUM link do `Header`, `BottomNav` ou `Footer` pode ter `href="#"`, `href=""`, `href="/termos"` ou `href="/privacidade"`.
I2: NENHUM componente de layout pode usar `<a ...><button ...></a>` (HTML interativo aninhado inválido).
I3: Todo script client-side de navegação DEVE ser idempotente em transições `ClientRouter` (`astro:page-load` sem duplicar event listeners).
I4: O JSON-LD gerado por `SeoHead.astro` DEVE ser sempre JSON sintaticamente válido (`JSON.parse` sem erro) e declarar localização `Ouro Branco`, `AL`, `BR`.

## Plano TDD & Critérios de Aceite
- [ ] **T1 (Ref: R1, R6):** Teste em `frontend/src/layouts/__tests__/BaseLayout.spec.ts` com `renderAstro()` verificando Skip Link (`getByRole('link', { name: /pular para o conteúdo/i })`), landmark `<main id="conteudo-principal">`, `<header>`, `<footer>` e `<nav>` mobile.
- [ ] **T2 (Ref: R2, E4, I4):** Teste em `frontend/src/components/layout/__tests__/SeoHead.spec.ts` validando `<title>`, `canonical`, meta tags OpenGraph e parsing do `<script type="application/ld+json">` contendo `Ouro Branco`.
- [ ] **T3 (Ref: R3, R4, R8, E3, I3):** Testes em `frontend/src/components/layout/__tests__/Header.spec.ts` e `frontend/src/lib/__tests__/mobile-drawer.spec.ts` validando abertura/fechamento do drawer, tecla `Escape`, restauração de foco, `aria-expanded`, idempotência em múltiplos `initMobileDrawer()` e `aria-current="page"`.
- [ ] **T4 (Ref: R5, R8, E2):** Teste em `frontend/src/components/layout/__tests__/BottomNav.spec.ts` validando exatamente 4 links (`Início`, `Batalhas`, `Acervo`, `Info`), rotas corretas e marcação `aria-current="page"` inclusive em subrota `/acervo/2019`.
- [ ] **T5 (Ref: R7, I1, I2):** Teste em `frontend/src/components/layout/__tests__/Footer.spec.ts` garantindo ausência de `/termos`, `/privacidade` e `href="#"`, e presença dos links reais das 5 rotas principais.
- [ ] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Implementar o conteúdo interno das páginas `/`, `/acervo`, `/batalhas`, `/programacao` e `/sobre` (Specs `05`, `06` e `07`).
- Criar o Lightbox de galeria ou filtros do acervo (Spec `06`).
- Adicionar busca global (search bar) no Header — desnecessária para o volume atual de páginas e prejudica o foco mobile-first.
