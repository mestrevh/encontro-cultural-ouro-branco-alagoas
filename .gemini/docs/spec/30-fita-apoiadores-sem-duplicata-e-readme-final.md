# SPEC: Fita de Apoiadores Sem Duplicação, Entrada Simplificada e README Final v1.0

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `30-fita-apoiadores-sem-duplicata-e-readme-final.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 8 (Acabamento Final & Documentação)` |
| **Dependências** | `SPEC 28`, `SPEC 29` |
| **Branch sugerida** | `feature/spec-30-fita-apoiadores-e-readme` |
| **Arquivos-alvo** | `README.md`, `frontend/src/data/sponsors.ts`, `frontend/src/styles/global.css`, `frontend/src/sections/SponsorsMarqueeSection.astro`, `frontend/src/sections/__tests__/SponsorsMarqueeSection.spec.ts`, `frontend/src/data/__tests__/sponsors.spec.ts` |

## Objetivo: Simplificar `SUPPORTERS_PIX` para aceitar apenas links ou nomes diretos, eliminar a duplicação visual e a lentidão na fita amarela de apoiadores e atualizar o `README.md` raiz com o registro objetivo do desafio, modelos utilizados, processo SDD+TDD e métricas reais do projeto.

## Entidades
- `SupporterEntry` (`src/data/sponsors.ts`): `string | SupporterItem` (aceita string direta de URL ou nome simples, além do formato objeto para compatibilidade).
- `normalizeSupporterItem(entry: SupporterEntry): SupporterItem` (`src/data/sponsors.ts`): converte URL (ex.: `https://www.instagram.com/mestrevh/`) em `{ id: 'mestrevh', handle: '@mestrevh', href }` e texto sem URL em `{ id, handle: texto }`.

## Pré-condições
PC1: `SPEC 28` e `SPEC 29` mescladas em `develop`.
PC2: `frontend/src/data/sponsors.ts` possui `https://www.instagram.com/mestrevh/` para validação real na fita amarela.

## Regras
R1 (Cadastro simplificado de apoiadores em `sponsors.ts`):
  - `SUPPORTERS_PIX` deve aceitar entradas em string (`readonly SupporterEntry[]`).
  - Se a string for uma URL `http://` ou `https://` (ex.: `https://www.instagram.com/mestrevh/`), `normalizeSupporterItem()` deve extrair o `@` do primeiro segmento do caminho (`@mestrevh`) e preservar a URL em `href`.
  - Se a string não for URL (ex.: `'Maria Silva'`), `normalizeSupporterItem()` deve manter exatamente o nome em `handle` sem `href`.
  - Manter `'https://www.instagram.com/mestrevh/'` em `SUPPORTERS_PIX`.

R2 (Fita amarela sem duplicação visual e com velocidade natural):
  - Em `frontend/src/styles/global.css`, definir `@keyframes ecob-ribbon-sweep` (`from { transform: translateX(100cqw); } to { transform: translateX(-100%); }`) e `--animate-ribbon-sweep: ecob-ribbon-sweep 14s linear infinite;`.
  - Em `@media (prefers-reduced-motion: reduce)`, `.ecob-ribbon-track` deve ficar com largura total, `flex-wrap: wrap`, `justify-content: center`, `animation: none` e `transform: none`.
  - Em `SponsorsMarqueeSection.astro` (`[data-supporters-ribbon]`), usar `@container` e renderizar **uma única trilha** `<ul>` com `.ecob-ribbon-track` e `animate-ribbon-sweep` (removendo a trilha duplicada `aria-hidden="true"`), renderizando o separador `•` apenas entre itens adjacentes.
  - Garantir que cada apoiador com `href` seja clicável (`target="_blank" rel="noopener noreferrer"`) e apareça apenas uma vez no HTML.

R3 (`README.md` raiz objetivo, sem emotes e com métricas reais):
  - Abrir explicitamente com `Desafio: o desenvolvedor não mexer em nenhuma linha de código, apenas com prompts.`
  - Não conter emojis ou emotes em nenhuma seção.
  - Documentar de forma objetiva: visão geral do projeto, modelos de IA e ferramentas utilizadas (explicitamente documentados no histórico e na execução: `Gemini 3.1 Pro`, `Gemini Hydrogen` via `Antigravity CLI`, `Docker`, `GitHub Pull Requests` e `Cloudflare Workers Builds`), processo de desenvolvimento (Next.js inicial -> Astro + Planos `plan-01`..`plan-06` -> Spec-Driven Development + TDD + Branch Deploy), arquitetura técnica e métricas reais observadas (commits, PRs, prompts, specs, rules, skills, páginas, componentes, seções, acervo de fotos/vídeos, testes Vitest e build estático).

## Exemplo (User stories)
E1: Dado `'https://www.instagram.com/mestrevh/'` e `'Maria Silva'` em `SUPPORTERS_PIX` Quando o visitante visualiza a fita amarela Então vê `@mestrevh` (link clicável) e `Maria Silva` (texto simples) passando uma única vez de ponta a ponta em velocidade legível, sem nomes duplicados.

## Invariantes (o que nunca pode quebrar)
I1: Zero texto visível `ECOB`, zero `bg-lambe`, zero `style=` inline, zero cores `#hex` hardcoded em `.astro` e HTML renderizado.
I2: Zero emojis/emotes no `README.md` raiz.
I3: Alvos táteis `>= 48px` (`min-h-12`) nos botões/links de ação; zero `<video>` e zero `<iframe>`.
I4: `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1):** `frontend/src/data/__tests__/sponsors.spec.ts` testa `normalizeSupporterItem()` para links do Instagram (com/sem barra final e query string), outras URLs, nomes simples sem link e objetos `SupporterItem`.
- [x] **T2 (Ref: R2, E1, I1, I3):** `frontend/src/sections/__tests__/SponsorsMarqueeSection.spec.ts` valida trilha única em `[data-supporters-ribbon]` (zero duplicação), renderização de string URL como link `@` e string simples como texto sem link, além de `animate-ribbon-sweep` / `@container`.
- [x] **T3 (Ref: R3, I2):** Verificação do `README.md` garantindo frase exata do desafio, ausência de emojis e presença das seções de modelos, processo e métricas.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Alterar o carrossel de Patrocinadores (`[data-sponsors-marquee]`) ou a área do QR Code Pix de R$ 10,00.
- Alterar páginas `/programacao`, `/modalidades`, `/historia` ou `/sobre`.
