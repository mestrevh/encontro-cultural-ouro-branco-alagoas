# Spec-Driven Development (SDD) — ECOB Ouro Branco - AL

> **Fonte Única da Verdade (SSOT):** Este diretório concentra todas as especificações técnicas e funcionais do site oficial do **Encontro Cultural de Ouro Branco - Alagoas (ECOB)**. Nenhuma alteração de código em `frontend/src/` deve ser iniciada sem uma Spec correspondente aprovada aqui.

---

## 1. Fluxo Oficial SDD + TDD Estrito

1. **Registro do Prompt:** Salvar o prompt do usuário em `.gemini/prompts/<N>.md`.
2. **Spec (SDD):** Consultar (ou criar/evoluir via `spec-model.md`) a Spec em `.gemini/docs/spec/NN-*.md`.
3. **Branch de `develop`:** Criar branch dedicada (`git checkout develop && git checkout -b <tipo>/<slug>`). Nunca commitar direto em `main` ou `develop`.
4. **Testes Primeiro (Red):** Traduzir `R*`, `E*` e `I*` da Spec em testes Vitest + Testing Library (`frontend/src/**/*.spec.ts`).
5. **Implementação Mínima (Green):** Escrever apenas o código necessário dentro do escopo da Spec (respeitando rigorosamente `## Fora do escopo`).
6. **Validação Completa:** Executar `cd frontend && npm run test` (100% verde) **e** `cd frontend && npm run build` (0 erros).
7. **Refactor & Pull Request:** Refatorar mantendo testes/build verdes, commitar com credenciais `mestrevh` (`victor-torugo@hotmail.com`) em Conventional Commits e abrir PR para `develop`.

---

## 2. Documentos de Base

- [spec-model.md](./spec-model.md) — Template oficial de Spec do projeto.
- [brainstorm-referencias.md](./brainstorm-referencias.md) — Auditoria do repositório, síntese de referências (Astro GitHub + Hip Hop/Eventos Culturais) e ADRs.
- [pesquisa-carrossel-e-referencias.md](./pesquisa-carrossel-e-referencias.md) — Pesquisa multiagente no GitHub (carrosséis Astro/Vanilla TS/WAI-ARIA) e fora do GitHub (sites de eventos, timelines históricas e modalidades) para a Onda 5.

---

## 3. Índice Mestre de Specs

| # | Spec | Onda | Dependências | Branch Sugerida | Status |
| --- | --- | --- | --- | --- | --- |
| **01** | [01-infraestrutura-build-testes-deploy.md](./01-infraestrutura-build-testes-deploy.md) | Onda 1 — Fundação | Nenhuma | `chore/spec-01-infra-build-tdd` | `Concluída` |
| **02** | [02-design-system-sertao-rua.md](./02-design-system-sertao-rua.md) | Onda 1 — Fundação | `SPEC 01` | `feature/spec-02-design-system` | `Concluída` |
| **03** | [03-layout-navegacao-seo-mobile.md](./03-layout-navegacao-seo-mobile.md) | Onda 1 — Fundação | `SPEC 01`, `SPEC 02` | `feature/spec-03-layout-nav-seo` | `Concluída` |
| **04** | [04-camada-dados-reais-e-pipeline-midia.md](./04-camada-dados-reais-e-pipeline-midia.md) | Onda 2 — Core & Conteúdo | `SPEC 01` | `feature/spec-04-dados-reais-midia` | `Concluída` |
| **05** | [05-landing-page-home-ecob.md](./05-landing-page-home-ecob.md) | Onda 2 — Core & Conteúdo | `SPEC 02`, `SPEC 03`, `SPEC 04` | `feature/spec-05-landing-home` | `Concluída` |
| **06** | [06-arquivo-vivo-galeria-lightbox.md](./06-arquivo-vivo-galeria-lightbox.md) | Onda 3 — Experiência | `SPEC 02`, `SPEC 03`, `SPEC 04` | `feature/spec-06-arquivo-vivo` | `Concluída` |
| **07** | [07-batalhas-programacao-sobre-info.md](./07-batalhas-programacao-sobre-info.md) | Onda 3 — Experiência | `SPEC 02`, `SPEC 03`, `SPEC 04` | `feature/spec-07-batalhas-prog-sobre` | `Concluída` |
| **08** | [08-refinamento-visual-midia-hd-console.md](./08-refinamento-visual-midia-hd-console.md) | Onda 4 — Refinamento & Qualidade | `SPEC 01`–`07` | `feature/spec-08-refinamento-visual-midia` | `Concluída` |
| **09** | [09-carrossel-hero-mobile-first.md](./09-carrossel-hero-mobile-first.md) | Onda 5 — Evolução Editorial & Experiência | `SPEC 05`, `SPEC 08` | `feature/spec-09-10-11-carrossel-historia-modalidades` | `Concluída` |
| **10** | [10-acervo-historia-linha-do-tempo.md](./10-acervo-historia-linha-do-tempo.md) | Onda 5 — Evolução Editorial & Experiência | `SPEC 04`, `SPEC 06`, `SPEC 08` | `feature/spec-09-10-11-carrossel-historia-modalidades` | `Concluída` |
| **11** | [11-renomeacao-batalhas-para-modalidades.md](./11-renomeacao-batalhas-para-modalidades.md) | Onda 5 — Evolução Editorial & Experiência | `SPEC 03`, `SPEC 05`, `SPEC 07`, `SPEC 08` | `feature/spec-09-10-11-carrossel-historia-modalidades` | `Concluída` |

---

## 4. Roadmap de Execução em 3 Ondas (Waves)

```mermaid
flowchart LR
    S01["SPEC 01: Infra, Build Vite 8, Cloudflare SSG & Helper TDD"]
    S02["SPEC 02: Design System Sertao Encontra a Rua"]
    S03["SPEC 03: Layout, Nav Mobile Thumb-Zone, Footer & SEO"]
    S04["SPEC 04: Dados Reais, Content Layer & Pipeline 67 Midias"]
    S05["SPEC 05: Landing Page Home ECOB (8 Dobras)"]
    S06["SPEC 06: Arquivo Vivo (/acervo) + VideoFacade + Lightbox"]
    S07["SPEC 07: /batalhas, /programacao, /sobre & FAQ"]
    REL["Release Final -> Merge main + Deploy Cloudflare"]

    S01 --> S02
    S01 --> S04
    S02 --> S03
    S03 --> S05
    S04 --> S05
    S03 --> S06
    S04 --> S06
    S03 --> S07
    S04 --> S07
    S05 --> REL
    S06 --> REL
    S07 --> REL
```

### Onda 1 — Fundação & Confiabilidade (`SPEC 01` -> `SPEC 02` -> `SPEC 03`)
- **Meta:** Destravar o build de produção Astro 7/Vite 8, alinhar deploy SSG puro no Cloudflare, habilitar testes semânticos reais (`renderAstro` + `@testing-library/dom`), instaurar o Design System *"Sertão Encontra a Rua"* e entregar a casca mobile-first acessível (Header + Bottom Bar + Footer real + SEO/JSON-LD).
- **Critério de Saída (DoD):** `npm run build` gera `./dist` limpo; zero links 404 no shell; fontes self-hosted via Astro 7 Fonts API; acessibilidade verificada via Testing Library.

### Onda 2 — Verdade Cultural & Vitrine Principal (`SPEC 04` -> `SPEC 05`)
- **Meta:** Erradicar 100% dos dados fictícios (`mock.ts`), catalogar e otimizar todos os 67 arquivos históricos reais (2017–2020) via Content Layer API + `astro:assets` + posters WebP dos MP4, e lançar a nova Home de 8 dobras com identidade visceral do ECOB.
- **Critério de Saída (DoD):** `mock.ts` removido do repositório; 0 referências a Unsplash ou Forró inventado; 57 itens de galeria (43 fotos AVIF/WebP + 14 vídeos com poster WebP) validados por schema Zod e testes.

### Onda 3 — Arquivo Vivo, Páginas Temáticas & Release (`SPEC 06` & `SPEC 07` em paralelo -> Release)
- **Meta:** Entregar a experiência completa do Arquivo Vivo (`/acervo` e `/acervo/[year]`) com filtros em URL, `VideoFacade` e Lightbox acessível + Web Share API, além das rotas `/batalhas`, `/programacao` e `/sobre` com FAQ nativo `<details>`, mapa de acesso a Ouro Branco-AL e estados honestos do evento.
- **Critério de Saída (DoD):** Todas as rotas renderizando estaticamente em `./dist`, `sitemap-index.xml` gerado, `404.html` presente, 100% dos testes verdes, revisão UX/A11y concluída e deploy validado via `wrangler dev` / Cloudflare Workers Static Assets.
