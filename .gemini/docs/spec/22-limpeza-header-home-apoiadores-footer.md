# SPEC 22 — Limpeza de Header, Título/Favicon ECOB, Hero Centralizado da 5ª Edição, Apoiadores, Local & Acesso e Footer Minimalista

- **Status:** `Concluída`
- **Onda:** Onda 8 — Refinamento Editorial Anti-Repetição
- **Dependências:** `SPEC 20`, `SPEC 21`
- **Branch:** `feature/spec-22-limpeza-header-home-apoiadores-footer`
- **Prompts de Origem:** `.gemini/prompts/66.md`, `.gemini/prompts/67.md`, `.gemini/prompts/68.md`, `.gemini/prompts/69.md`, `.gemini/prompts/70.md`, `.gemini/prompts/72.md`, `.gemini/prompts/73.md`, `.gemini/prompts/74.md`, `.gemini/prompts/75.md`, `.gemini/prompts/83.md`

---

## 1. Objetivo

Eliminar repetições visuais e textuais na navegação global e na página inicial (`/`), tornando o cabeçalho, o título do site/favicon, o Hero da 5ª Edição, a faixa de Apoiadores, o bloco de acesso e o rodapé mais diretos, centralizados e limpos — mantendo acessibilidade WCAG 2.1 AA/AAA, prioridade Mobile-First (`360px`–`430px` em 4G) e estética 100% Dark Street.

---

## 2. Entidades & Arquivos Impactados

- `frontend/src/data/navigation.ts` (`NavChildItem`, `NavItem.children`, remoção de `FOOTER_NAV_ITEMS`)
- `frontend/src/components/layout/Header.astro`
- `frontend/src/data/site.ts`, `frontend/src/pages/{404,modalidades,programacao,historia/index}.astro`, `frontend/src/lib/web-share.ts`
- `frontend/public/favicon.svg`
- `frontend/src/sections/HeroSection.astro`
- `frontend/src/sections/SponsorsMarqueeSection.astro`
- `frontend/src/sections/EventDirectInfoSection.astro`
- `frontend/src/components/layout/Footer.astro`

---

## 3. Pré-condições

- `SPEC 20` e `SPEC 21` concluídas e integradas em `develop`.
- Nenhum dado fictício inserido (datas futuras não confirmadas continuam omitidas de `<time>`; apenas Instagram oficial `@encontro_cultural_ob` ativo).

---

## 4. Regras Funcionais & Não-Funcionais

- **R1 (Header Centralizado + Dropdown História):**
  - Remover a logo circular e o texto `ECOB` do `Header.astro` (tanto na barra superior quanto no topo do drawer mobile).
  - No celular (`< md`), exibir centralizado o nome da página atual (`5ª Edição`, `Programação`, `Modalidades`, `História`, `Sobre`, e `História - <ano>` nas rotas `/historia/2017`–`2020`).
  - Centralizar horizontalmente as 5 opções de navegação no desktop (`md:justify-center`).
  - Restaurar o acesso aos anos anteriores dentro de **História**: `Visão Geral` (`/historia`), `2017` (`/historia/2017`), `2018` (`/historia/2018`), `2019` (`/historia/2019`) e `2020` (`/historia/2020`), via `<details data-header-dropdown>` no desktop e grade de botões/links no drawer mobile (sem `Próxima Edição`).
  - O destaque ativo (`aria-current="page"`) para `Visão Geral` (`/historia`) deve corresponder exatamente a `/historia`, evitando marcar `Visão Geral` quando o usuário estiver em `/historia/2019`.
- **R2 (Título sem `ECOB` + Favicon com `ECOB`):**
  - Remover o prefixo `ECOB — ` de `SITE_METADATA.defaultTitle` (`Encontro Cultural de Ouro Branco - AL`) e dos títulos das páginas (`modalidades.astro`, `programacao.astro`, `historia/index.astro`, `404.astro` e fallback em `web-share.ts`).
  - Atualizar `frontend/public/favicon.svg` substituindo o monograma `OB` pelo monograma **`ECOB`** com `<title>ECOB</title>`, preservando o círculo `#0F0E0C` com contorno e traços `#F5B82E`.
- **R3 (Hero `#inicio` Centralizado & Limpo):**
  - Remover os dois badges retangulares (`status.badgeLabel` e `Ouro Branco - AL`), o texto `"Uma Lenda Nunca Morre" • Em memória de Aílon Silva` e o parágrafo `{status.subheadline}`.
  - Centralizar a logo (`emblemImg`) na coluna principal do Hero.
  - Exibir o `<h1>` centralizado em 2 linhas: `5ª Edição` (`text-algodao`) na primeira linha e `Batalha de Ouro` (`text-ouro`) na segunda linha.
  - Manter os 4 quadrados do `<dl>` (`Data`, `Local`, `Entrada`, `Modalidades`) e os botões de ação centralizados.
  - Na `<figcaption>` da imagem oficial, exibir apenas **`Uma Lenda Nunca Morre`** (`UPCOMING_THEME.tagline`).
  - No mobile (`< lg`), exibir o `<figure>` da arte oficial no topo (`order-first lg:order-2`) e a coluna textual abaixo (`order-2 lg:order-1`), preservando no desktop texto à esquerda e arte à direita.
- **R4 (Seção `#apoiadores` Minimalista):**
  - Renomear a seção de `id="patrocinadores"` para `id="apoiadores"` (`data-home-section="supporters-marquee"`).
  - Remover eyebrow e parágrafo explicativo do cabeçalho, exibindo apenas o título centralizado **`Apoiadores`**, o carrossel marquee contínuo com as logos/espaços e o botão centralizado abaixo **`Apoiar no @encontro_cultural_ob`** apontando para `SITE_METADATA.instagramUrl`.
- **R5 (Informações Diretas — Apenas Local & Acesso):**
  - Em `EventDirectInfoSection.astro`, remover a coluna `Atualizações & Apoio`, mantendo somente o bloco **`Local & Acesso`** com indicação de Ouro Branco — Sertão Alagoano (AL-130, entrada gratuita) e link acessível para o Google Maps.
- **R6 (Footer Minimalista):**
  - Em `Footer.astro`, remover logo, `ECOB`, descrição institucional, `<nav>` de navegação e `Batalha de Ouro — Uma Lenda Nunca Morre`.
  - Exibir os ícones/logos SVG clicáveis do **Instagram** (`https://www.instagram.com/encontro_cultural_ob/`) e do **YouTube** (`https://www.youtube.com/@encontroculturalob7594`) (`min-h-12 min-w-12`, `target="_blank"`, `rel="noopener noreferrer"`) e o texto:
    `© 2017 Encontro Cultural de Ouro Branco — Alagoas. Todos os direitos reservados.`
  - Preservar `pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0` e `overflow-x-clip`.
- **R7 (Remoção Global de `ECOB` na Interface):**
  - Nenhum texto visível, título `<title>`, `alt`, `aria-label`, legenda, crédito ou descrição de página/conteúdo deve exibir a sigla `ECOB` (preservando o monograma `ECOB` exclusivamente em `frontend/public/favicon.svg`).
  - Onde `Encontro Cultural de Ouro Branco` já estiver presente na mesma frase/campo, remove-se `ECOB`; onde `ECOB` aparecer isolado, substitui-se por `Encontro Cultural de Ouro Branco - Alagoas`.
- **R8 (Página `/sobre` com Organizadores):**
  - Remover a logo circular, o link `@encontro_cultural_ob` e os botões redundantes `Ver 5ª Edição` e `História 2017–2020` do corpo de `/sobre`.
  - Exibir o texto institucional de apresentação em **um único parágrafo (`<p>`) mesclado**, unindo origem (2017, independente, gratuito, construído pela comunidade, Breaking e Cultura Hip Hop no Sertão Alagoano) e propósito atual (B-Boys, B-Girls, famílias e parceiros locais rumo à 5ª Edição — Batalha de Ouro) sem repetir `Ouro Branco - AL`.
  - Adicionar a seção **Organizadores** com dois botões em pílula: Instagram `https://www.instagram.com/bboyjuniorgs_/` (`@bboyjuniorgs_`) e e-mail `mailto:viih.torugo@gmail.com` (`viih.torugo@gmail.com`).
- **R9 (Página `/programacao` Em Breve Minimalista):**
  - No estado padrão (`acervo_preparacao`), remover todo o conteúdo anterior de `/programacao` e exibir apenas o `<h1>` centralizado em 3 linhas: `EM BREVE...` (branco `text-algodao`), `BATALHA DE OURO` (dourado `text-ouro`) e `UMA LENDA NUNCA MORRE` (dourado `text-ouro`).
  - Manter o ramo `edicao_anunciada` preservado para ativação futura da grade oficial.

---

## 5. Exemplos (User Stories)

- **E1:** Ao abrir `/` no celular ou desktop, o visitante vê o menu centralizado sem logo repetida no topo, pode expandir `História` para ir direto a `2017`–`2020`, vê no Hero a logo centralizada acima do título em 2 linhas (`5ª Edição` / `Batalha de Ouro`), os 4 quadrados e apenas `Uma Lenda Nunca Morre` na legenda da arte.
- **E2:** Ao rolar a Home, vê a faixa `Apoiadores` centralizada com o carrossel e botão centralizado `Apoiar no @encontro_cultural_ob`, seguida apenas de `Local & Acesso` com link do Google Maps.
- **E3:** No rodapé de qualquer página, encontra apenas o botão com ícone do Instagram oficial e o copyright `© 2017 Encontro Cultural de Ouro Branco — Alagoas. Todos os direitos reservados.`
- **E4:** Na aba do navegador, lê `Encontro Cultural de Ouro Branco - AL` acompanhado do favicon com monograma `ECOB`.

---

## 6. Invariantes

- **I1:** Estética 100% Dark Street (`asfalto`, `pedra`, `grafite`, `ouro`, `terracota`, `algodao`, `poeira`, `tinta`), zero `bg-lambe`, zero cores `#hex` hardcoded em `.astro`, zero atributo `style=` inline.
- **I2:** Alvos táteis `>= 48px` (`min-h-12` / `min-w-12`), zero `<button>` dentro de `<a>`, `overflow-x-clip` preservado.
- **I3:** Zero rotas legadas (`/batalhas`, `/historia/proxima-edicao`, `/termos`, `/privacidade`).
- **I4:** Zero dados fictícios; `whatsappUrl` e `email` permanecem `undefined`.
- **I5:** Zero `<video>` ou `<iframe>` na carga inicial HTML da Home.
- **I6:** Todos os testes Vitest verdes e `npm run build` com 0 erros.

---

## 7. Plano TDD & Critérios de Aceite

1. Atualizar os testes antes da implementação (`Header.spec.ts`, `Footer.spec.ts`, `HeroSection.spec.ts`, `SponsorsMarqueeSection.spec.ts`, `index.spec.ts`, `modalidades.spec.ts`, `infra.spec.ts`).
2. Confirmar falha (Red) via `npm run test`.
3. Implementar R1–R6 com alterações mínimas.
4. Confirmar `npm run test` (100% verde) e `npm run build` (0 erros).

---

## 8. Fora do escopo

- Alterações de conteúdo nas páginas `/programacao`, `/modalidades`, `/sobre` e `/historia/2017`–`2020` (exceto remoção do prefixo `ECOB — ` nos títulos HTML).
- Alteração da `BottomNav.astro`.
- Cadastro de patrocinadores/apoiadores reais ainda não fornecidos.
