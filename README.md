# Encontro Cultural de Ouro Branco - Alagoas

Portal oficial e Arquivo Vivo Mobile-First do Encontro Cultural de Ouro Branco - Alagoas (Breaking 1vs1, Breaking 2vs2, Free Step e Cultura Hip Hop no Sertão Alagoano desde 2017).

**Desafio: o desenvolvedor não mexer em nenhuma linha de código, apenas com prompts.**

---

## 1. Modelos e Ferramentas Utilizados

O desenvolvimento do repositório foi conduzido via prompts no terminal usando agentes de IA e automação completa de versionamento e deploy:

- **Modelos de linguagem:** `Gemini 3.1 Pro` (especificação, planejamento inicial e execução guiada por prompts) e `Gemini Hydrogen` (evolução editorial, correções finais, testes automatizados e fechamento das entregas).
- **Agente e CLI:** `Antigravity CLI` com governança própria em `.gemini/` (`GEMINI.md`, regras em `.gemini/rules/` e skills em `.gemini/skills/`).
- **Ambiente de isolamento inicial:** `Docker` para execução isolada das etapas iniciais de setup e dependências.
- **Versionamento e entrega contínua:** `Git Flow` + `GitHub Pull Requests` + `Cloudflare Workers Builds` (pré-visualização automática por branch/commit e deploy estático em `./dist`).

---

## 2. Processo de Desenvolvimento

### Fase 1 — Inicialização e Primeiros Protótipos (19/05/2026 – 08/06/2026)
1. Criação do repositório e tentativa inicial com Next.js (`19/05/2026`).
2. Configuração de prompts, rules, skills e planos sequenciais (`plan-01.md` a `plan-06.md`) com foco em TDD e Mobile-First (`04–05/06/2026`).
3. Migração do frontend para **Astro + Tailwind CSS + Vitest** e configuração inicial de deploy estático na **Cloudflare Workers**.

### Fase 2 — Auditoria e Migração para SDD + TDD Estrito
Uma auditoria técnica registrada em `.gemini/docs/spec/brainstorm-referencias.md` detectou falhas do ciclo legado (conflito `astro@7.2.4` com override do Vite 7, desalinhamento entre SSG e `wrangler.jsonc`, dados fictícios em `mock.ts`, paleta azul genérica e testes acoplados a strings). A partir disso, todo o projeto foi reestruturado em:

- **Spec-Driven Development (SDD):** nenhuma alteração em `frontend/src/` sem especificação prévia em `.gemini/docs/spec/NN-*.md` seguindo `spec-model.md`.
- **TDD estrito (`Spec -> Branch -> Red -> Green -> Build -> Refactor -> PR`):** testes semânticos reais com `AstroContainer` (`renderAstro()`), `happy-dom` e `@testing-library/dom`.
- **Branch Deploy Workflow:** branches dedicadas a partir de `develop`, gate duplo obrigatório (`npm run test` + `npm run build`) e abertura de Pull Request para `develop` antes de integrar em `main`.
- **Verdade Cultural:** eliminação total de dados fictícios e criação da identidade visual *100% Dark Street* ("Sertão Encontra a Rua").

### Fase 3 — Evolução Editorial e Funcionalidades Finais (Specs 09 a 30)
- **Home (`/`):** Hero direto da 5ª Edição (*Batalha de Ouro — Uma Lenda Nunca Morre*), vitrine de **Patrocinadores** em carrossel contínuo, fita amarela de **Apoiadores via Pix** sem duplicação e com cadastro simplificado (apenas link do Instagram ou nome), **QR Code Pix estático de R$ 10,00** + botão **Pix Copia e Cola (R$ 10,00)** + aviso de comprovante no Instagram e bloco **Local & Acesso**.
- **História Viva (`/historia` e `/historia/2017`–`2020`):** carrossel fotográfico WAI-ARIA, linha do tempo cronológica, páginas dedicadas para as 4 edições com paletas inspiradas nos cartazes reais (`SPEC 23`), pódios oficiais, fachadas sob demanda para vídeos MP4 (`VideoFacade`) e YouTube (`YouTubeFacade`) e lightbox acessível com Web Share API.
- **Modalidades (`/modalidades`):** `Breaking 1vs1` e `Breaking 2vs2` com regras oficiais, jurados (`Em breve...`), premiação (`Em breve...`) e campeões reais.
- **Programação (`/programacao`) e Sobre (`/sobre`):** estado honesto `Em Breve` para a 5ª Edição (`acervo_preparacao`), história resumida desde 2017 e contatos oficiais dos organizadores.

---

## 3. Arquitetura e Stack Técnica

- **Framework:** Astro `7.2.4` (`output: 'static'`, `ClientRouter` para transições, `devToolbar: false`)
- **Estilização:** Tailwind CSS `4.0.0` (`@tailwindcss/vite 4.3.0`, tokens HSL em `frontend/src/styles/global.css`)
- **Tipografia Self-Hosted:** `@fontsource/big-shoulders-display`, `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono` (subsets `latin` locais)
- **Camada de Dados e Mídia:** Astro Content Layer API + Zod (`frontend/src/content.config.ts`), imagens otimizadas via `astro:assets`, geração de BR Code Pix + QR Code SVG em tempo de build com `uqr` (`0.1.3`)
- **Testes Automatizados:** Vitest `4.1.11`, `happy-dom 20.0.0` e `@testing-library/dom 10.4.0`
- **Hospedagem:** Cloudflare Workers Static Assets (`frontend/wrangler.jsonc`)

---

## 4. Métricas do Projeto

| Categoria | Medida Verificada |
| --- | --- |
| **Especificações SDD (`.gemini/docs/spec/`)** | 30 Specs documentadas (`SPEC 01`–`SPEC 30`, sendo `SPEC 26` reservada como blueprint pós-evento) |
| **Governança de Agente (`.gemini/`)** | 5 Rules obrigatórias e 8 Skills especializadas |
| **Histórico de Prompts (`.gemini/prompts/`)** | 103 arquivos de prompt versionados (sequência `1.md` a `111.md`) |
| **Versionamento Git / GitHub** | 134+ commits no histórico de `develop` e 33+ Pull Requests integrados entre feature branches, `develop` e `main` |
| **Páginas Estáticas Geradas (`/dist`)** | 10 rotas HTML (`/`, `/programacao`, `/modalidades`, `/sobre`, `/historia`, `/historia/2017`–`2020`, `/404`) + `sitemap-index.xml` |
| **Arquitetura Frontend (`frontend/src/`)** | 20 componentes `.astro`, 4 seções da Home e 13 módulos utilitários TypeScript (`src/lib/`) |
| **Acervo Real Catalogado (`gallery.json`)** | 129 itens validados por schema Zod (106 fotografias + 23 vídeos MP4 em `public/media/`, totalizando 108,47 MB de vídeo sob demanda) |
| **Edições e Modalidades** | 4 edições históricas (2017–2020) e 2 modalidades competitivas (`Breaking 1vs1`, `Breaking 2vs2`) |
| **Suíte de Testes (Vitest)** | 46 arquivos `*.spec.ts` (196 testes aprovados) |
| **Bundle Client-Side (`dist/_astro/`)** | 7 chunks JS somando 33,19 KB e 1 CSS de 58,89 KB (geração do QR Code Pix executada 100% em build) |

---

## 5. Estrutura e Execução Local

```text
.
├── .gemini/
│   ├── docs/spec/          # Especificações SDD (SSOT)
│   ├── prompts/            # Histórico sequencial dos prompts recebidos
│   ├── rules/              # Regras obrigatórias (SDD, TDD, Tailwind v4, Astro, Git Flow)
│   └── skills/             # Skills de execução do Antigravity CLI
└── frontend/
    ├── public/             # _headers, _redirects, robots.txt, favicons e vídeos MP4
    ├── src/
    │   ├── assets/media/   # Fotografias reais e posters (2017–2020 + 5ª Edição)
    │   ├── components/     # Primitivas UI, Layout e Mídia (VideoFacade, Lightbox)
    │   ├── content/        # Coleções JSON validadas (editions, gallery, modalities)
    │   ├── data/           # Configurações estáticas (site, sponsors, navigation, faq)
    │   ├── lib/            # Lógica pura TS e utilitários client-side
    │   ├── pages/          # Rotas estáticas Astro
    │   ├── sections/       # Seções da Home
    │   └── styles/         # Design tokens Tailwind v4 e animações
    ├── astro.config.mjs
    └── wrangler.jsonc
```

### Comandos (`frontend/`)

```bash
cd frontend
npm ci
npm run test     # Executa toda a suíte Vitest + happy-dom + Testing Library
npm run build    # Gera o site estático final em frontend/dist/
```

### Cadastro de Apoiadores via Pix
Para incluir novos apoiadores na fita amarela da página inicial, edite `SUPPORTERS_PIX` em `frontend/src/data/sponsors.ts` informando apenas a URL do Instagram (para extrair o `@` e gerar link clicável) ou o nome simples quando não houver link:

```ts
export const SUPPORTERS_PIX: readonly SupporterEntry[] = [
  'https://www.instagram.com/mestrevh/',
  'Nome do Apoiador',
];
```
