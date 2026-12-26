# SPEC: Transição de "Conhecer as Batalhas" / "Batalhas" para "Modalidades" v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `11-renomeacao-batalhas-para-modalidades.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 5 (Evolução Editorial & Experiência — Alta)` |
| **Dependências** | `SPEC 03`, `SPEC 05`, `SPEC 07`, `SPEC 08` |
| **Branch sugerida** | `feature/spec-09-10-11-carrossel-historia-modalidades` |
| **Arquivos-alvo** | `frontend/src/data/navigation.ts`, `frontend/src/pages/modalidades.astro` (substituindo `batalhas.astro`), `frontend/src/sections/HeroSection.astro`, `frontend/src/sections/ModalitiesBentoSection.astro`, `frontend/src/sections/PracticalInfoSection.astro`, `frontend/src/pages/sobre.astro`, `frontend/src/components/layout/BottomNav.astro`, `frontend/public/_redirects`, `frontend/src/components/layout/__tests__/{Header,BottomNav,Footer}.spec.ts`, `frontend/src/sections/__tests__/{HeroSection,ModalitiesBentoSection}.spec.ts`, `frontend/src/pages/__tests__/{index,modalidades}.spec.ts` |

## Objetivo: Renomear de forma consistente o CTA "Conhecer as Batalhas", a navegação principal e a rota canônica `/batalhas` para **"Modalidades"** (`/modalidades`), refletindo fielmente que o ECOB abrange não apenas batalhas competitivas, mas todas as modalidades culturais (Breaking 1vs1, Breaking 2vs2, Batalha Kids, Free Step e Cyphers), mantendo redirecionamentos 301 sem quebra de links antigos.

## Entidades
- NavigationItem { label: 'Início' | 'Modalidades' | 'Acervo' | 'Programação' | 'Sobre'!, href: '/' | '/modalidades' | '/acervo' | '/programacao' | '/sobre'!, icon: NavIcon!, showInHeader: boolean!, showInBottomNav: boolean! }
- LegacyRedirectRule { from: '/artistas' | '/batalhas'!, to: '/modalidades'!, status: 301! }

## Pré-condições
PC1: `SPEC 03`, `SPEC 05`, `SPEC 07` e `SPEC 08` concluídas em `develop`.
PC2: Auditoria completa de referências de `Batalhas` vs nomes culturais legítimos (`Batalha Kids`, `BATALHAS 2VS2`, etc.) registrada em `pesquisa-carrossel-e-referencias.md`.

## Regras
R1: **CTA do Hero da Home (`HeroSection.astro`):**
  - Alterar o CTA secundário padrão de `{ label: 'Conhecer as Batalhas', href: '/batalhas' }` para `{ label: 'Modalidades', href: '/modalidades' }`.

R2: **Navegação Global Unificada (`navigation.ts` + Shell Mobile-First):**
  - Em `frontend/src/data/navigation.ts`, alterar o segundo item de `{ label: 'Batalhas', href: '/batalhas' }` para `{ label: 'Modalidades', href: '/modalidades' }` — atualizando automaticamente `Header.astro` (desktop + mobile drawer), `BottomNav.astro` e `Footer.astro`.
  - Garantir ergonomia Mobile 360px no `BottomNav.astro`: o rótulo `"Modalidades"` DEVE caber sem truncar de forma quebrada nem causar overflow horizontal em `360px` (`px-1 text-[11px] sm:text-xs`, alvo tátil `>= 48px`).

R3: **Rota Canônica `/modalidades` & Redirects 301 sem Cadeia:**
  - Migrar `frontend/src/pages/batalhas.astro` para `frontend/src/pages/modalidades.astro` e **remover** `frontend/src/pages/batalhas.astro`.
  - Atualizar `canonicalPath="/modalidades"`, `pageTitle` (`Modalidades | ECOB — Encontro Cultural de Ouro Branco - AL`), H1 (`Modalidades do ECOB` / `Modalidades`) e IDs semânticos (`modalidades-hero-heading`, `modalidades-cta-heading`), preservando as 5 modalidades reais, regras objetivas, critérios de avaliação e a seção `#codigo-da-roda`.
  - Atualizar `frontend/public/_redirects` para redirecionar sem cadeia:
    - `/artistas /modalidades 301`
    - `/batalhas /modalidades 301`

R4: **Links Internos & Títulos Consistentes em Toda a Aplicação:**
  - Em `ModalitiesBentoSection.astro`: atualizar H2 para `"Modalidades"`, botão de regras para `href="/modalidades"` e todos os cards para `href={'/modalidades#' + modality.slug}`.
  - Em `PracticalInfoSection.astro`: atualizar link do Código da Roda para `href="/modalidades#codigo-da-roda"`.
  - Em `sobre.astro`: atualizar botão `"Ver Modalidades"` para `href="/modalidades"`.
  - Nenhum link interno (`href`) em `frontend/src/` pode apontar para `/batalhas`.

R5: **Preservação Estrita da Verdade Cultural (Nomes Próprios):**
  - **NÃO** renomear nomes próprios ou vocabulário cultural autêntico da cena Hip Hop/Breaking: manter `"Batalha Kids"` (`slug: "batalha-kids"`), `'BATALHAS 2VS2'` / `'BATALHA KIDS'` no ticker, categoria `'batalhas'` no FAQ/cronograma e títulos/descrições históricas reais do acervo.

## Exemplo (User stories)
E1: Dado um visitante abrindo `/` no celular Quando olha para os botões do Hero Então vê o CTA primário `"Explorar Arquivo Vivo"` e o CTA secundário `"Modalidades"` levando diretamente para `/modalidades`.
E2: Dado um visitante usando o Header, o Mobile Drawer, a Bottom Bar ou o Footer Quando procura pelas categorias do encontro Então vê o item `"Modalidades"` apontando para `/modalidades`, com estado ativo (`aria-current="page"`) funcionando corretamente em `/modalidades`.
E3: Dado um visitante com link antigo salvo para `/batalhas` ou `/artistas` Quando acessa no Cloudflare Workers Static Assets Então é redirecionado via `301` diretamente para `/modalidades`.
E4: Dado um visitante acessando `/modalidades` Quando navega pelas 5 modalidades Então continua encontrando Breaking 1vs1, Breaking 2vs2, Batalha Kids, Free Step, Cyphers e o Código da Roda com 100% de acessibilidade e fotos HD reais.

## Invariantes (o que nunca pode quebrar)
I1: `frontend/src/pages/batalhas.astro` e `frontend/src/pages/artistas.astro` NÃO existem; `frontend/src/pages/modalidades.astro` é a única página canônica.
I2: ZERO links internos (`href="/batalhas..."`) em `frontend/src/**/*.{astro,ts}` e ZERO ocorrências de `"Conhecer as Batalhas"` na UI.
I3: `frontend/public/_redirects` contém exatamente os redirects diretos `/artistas /modalidades 301` e `/batalhas /modalidades 301`.
I4: As 5 modalidades reais (`breaking-1vs1`, `breaking-2vs2`, `batalha-kids`, `free-step`, `cyphers`) e o `#codigo-da-roda` permanecem 100% íntegros.
I5: Estética 100% Dark Street (`0` ocorrências de `bg-lambe`) e alvos táteis `>= 48px` em todos os links/botões.

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R2, I2):** Atualizar `Header.spec.ts`, `BottomNav.spec.ts` e `Footer.spec.ts` validando o item `{ label: 'Modalidades', href: '/modalidades' }` e `aria-current="page"` em `/modalidades`.
- [x] **T2 (Ref: R1, R4, I2):** Atualizar `HeroSection.spec.ts`, `ModalitiesBentoSection.spec.ts` e `pages/__tests__/index.spec.ts` validando CTA `"Modalidades"` (`/modalidades`), links `/modalidades#<slug>` e `/modalidades#codigo-da-roda`, e ausência de `/batalhas`.
- [x] **T3 (Ref: R3, R5, I1, I3, I4, I5):** Migrar `pages/__tests__/batalhas.spec.ts` para `pages/__tests__/modalidades.spec.ts` validando renderização de `/modalidades`, H1 `"Modalidades"`, 5 modalidades (incluindo `"Batalha Kids"`), `#codigo-da-roda`, ausência de `batalhas.astro` e `artistas.astro`, e presença dos redirects 301 em `frontend/public/_redirects`.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde — 40 arquivos / 153 testes) e `cd frontend && npm run build` (0 erros, gerando `dist/modalidades/index.html` e sem `dist/batalhas/`).

## Fora do escopo
- Alterar o slug ou nome próprio de `"Batalha Kids"` (`batalha-kids.json`).
- Remover referências culturais autênticas à palavra "batalha" nos textos históricos do acervo (2017–2020), FAQ ou descrições de Breaking.
- Alterar a paleta Dark Street ou adicionar novas modalidades fictícias.
