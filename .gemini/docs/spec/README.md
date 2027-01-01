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
| **12** | [12-auditoria-multiagente-ux-a11y-4g-conformidade.md](./12-auditoria-multiagente-ux-a11y-4g-conformidade.md) | Onda 5 — Auditoria, 4G, WCAG & Higiene | `SPEC 01`–`11` | `feature/spec-09-10-11-carrossel-historia-modalidades` | `Concluída` |
| **13** | [13-historia-por-ano-substitui-acervo.md](./13-historia-por-ano-substitui-acervo.md) | Onda 5 — História por Ano | `SPEC 03`, `SPEC 04`, `SPEC 10`, `SPEC 12` | `feature/spec-09-10-11-carrossel-historia-modalidades` | `Concluída` |
| **14** | [14-historia-2017-primeira-edicao.md](./14-historia-2017-primeira-edicao.md) | Onda 6 — Histórias Completas por Edição | `SPEC 04`, `SPEC 06`, `SPEC 08`, `SPEC 10`, `SPEC 12`, `SPEC 13` | `feature/spec-14-17-historias-edicoes` | `Concluída` |
| **15** | [15-historia-2018-segunda-edicao.md](./15-historia-2018-segunda-edicao.md) | Onda 6 — Histórias Completas por Edição | `SPEC 04`, `SPEC 06`, `SPEC 08`, `SPEC 10`, `SPEC 12`, `SPEC 13` | `feature/spec-14-17-historias-edicoes` | `Concluída` |
| **16** | [16-historia-2019-terceira-edicao.md](./16-historia-2019-terceira-edicao.md) | Onda 6 — Histórias Completas por Edição | `SPEC 04`, `SPEC 06`, `SPEC 08`, `SPEC 10`, `SPEC 12`, `SPEC 13` | `feature/spec-14-17-historias-edicoes` | `Concluída` |
| **17** | [17-historia-2020-quarta-edicao.md](./17-historia-2020-quarta-edicao.md) | Onda 6 — Histórias Completas por Edição | `SPEC 04`, `SPEC 06`, `SPEC 08`, `SPEC 10`, `SPEC 12`, `SPEC 13` | `feature/spec-14-17-historias-edicoes` | `Concluída` |
| **18** | [18-historia-proxima-edicao-batalha-de-ouro.md](./18-historia-proxima-edicao-batalha-de-ouro.md) | Onda 6 — Histórias Completas por Edição | `SPEC 04`, `SPEC 06`, `SPEC 08`, `SPEC 10`, `SPEC 13` | `feature/spec-18-proxima-edicao-batalha-de-ouro` | `Concluída` |
| **19** | [19-modalidades-por-evidencia-e-instagram-oficial.md](./19-modalidades-por-evidencia-e-instagram-oficial.md) | Onda 7 — Catálogo por Evidência & Canal Oficial | `SPEC 03`, `SPEC 04`, `SPEC 05`, `SPEC 11`, `SPEC 14`–`18` | `feature/spec-19-modalidades-evidencia-instagram` | `Concluída` |
| **20** | [20-reestruturacao-editorial-5a-edicao.md](./20-reestruturacao-editorial-5a-edicao.md) | Onda 8 — Reestruturação Editorial Anti-AI-Slop | `SPEC 01`–`19` | `feature/spec-20-reestruturacao-editorial-5a-edicao` | `Concluída` |
| **21** | [21-home-patrocinadores-marquee-e-sobre-simples.md](./21-home-patrocinadores-marquee-e-sobre-simples.md) | Onda 8 — Home Patrocinadores Marquee & /sobre Simples | `SPEC 20` | `feature/spec-20-reestruturacao-editorial-5a-edicao` | `Concluída` |
| **22** | [22-limpeza-header-home-apoiadores-footer.md](./22-limpeza-header-home-apoiadores-footer.md) | Onda 8 — Limpeza de Header, Título/Favicon, Hero, Apoiadores, Acesso e Footer | `SPEC 20`, `SPEC 21` | `feature/spec-22-limpeza-header-home-apoiadores-footer` | `Concluída` |
| **23** | [23-paleta-de-cores-por-edicao.md](./23-paleta-de-cores-por-edicao.md) | Onda 8 — Paletas de Cores Armazenadas por Edição Histórica | `SPEC 02`, `SPEC 14`–`17`, `SPEC 22` | `feature/spec-22-limpeza-header-home-apoiadores-footer` | `Concluída` |
| **24** | [24-acervo-2020-numeracao-e-historia-fluida.md](./24-acervo-2020-numeracao-e-historia-fluida.md) | Onda 8 — Acervo 2020 (Fotos & Vídeos), Numeração Padronizada e História Fluida | `SPEC 04`, `SPEC 14`–`17`, `SPEC 22`, `SPEC 23` | `feature/spec-24-acervo-2020-historia-fluida` | `Concluída` |
| **25** | [25-historia-padronizacao-fluida-2018-2020.md](./25-historia-padronizacao-fluida-2018-2020.md) | Onda 8 — Padronização Fluida das Páginas Históricas 2018–2020 no Molde de 2017 | `SPEC 14`–`17`, `SPEC 24` | `feature/spec-24-acervo-2020-historia-fluida` | `Concluída` |
| **26** | [26-historia-5a-edicao-blueprint-futuro.md](./26-historia-5a-edicao-blueprint-futuro.md) | Onda 9 — Blueprint Futuro da 5ª Edição (Não Pública) | `SPEC 25` | `—` | `Planejada (Pós-Evento — Não Pública)` |
| **27** | [27-modalidades-simplificadas-regras-jurados-campeoes.md](./27-modalidades-simplificadas-regras-jurados-campeoes.md) | Onda 8 — Simplificação da Página `/modalidades` (Hero 3 Linhas + Regras, Jurados e Campeões) | `SPEC 19`, `SPEC 20`, `SPEC 21` | `feature/spec-24-acervo-2020-historia-fluida` | `Concluída` |
| **28** | [28-patrocinadores-e-apoiadores-pix.md](./28-patrocinadores-e-apoiadores-pix.md) | Onda 8 — Patrocinadores (Logo + Nome) e Apoiadores via Pix (Fita Amarela) | `SPEC 21`, `SPEC 22` | `feature/spec-28-patrocinadores-e-apoiadores-pix` | `Concluída` |
| **29** | [29-pix-qr-10-reais-e-premiacao-modalidades.md](./29-pix-qr-10-reais-e-premiacao-modalidades.md) | Onda 8 — Pix QR Code R$ 10,00 na Home & Premiação em /modalidades | `SPEC 27`, `SPEC 28` | `feature/spec-29-pix-qr-10-reais-e-premiacao` | `Concluída` |
| **30** | [30-fita-apoiadores-sem-duplicata-e-readme-final.md](./30-fita-apoiadores-sem-duplicata-e-readme-final.md) | Onda 8 — Fita de Apoiadores Sem Duplicata, Entrada Link/Nome e README Final | `SPEC 28`, `SPEC 29` | `feature/spec-30-fita-apoiadores-e-readme` | `Concluída` |

---

## 4. Roadmap de Execução em 5 Ondas (Waves)

```mermaid
flowchart LR
    S01["SPEC 01: Infra, Build Vite 8, Cloudflare SSG & Helper TDD"]
    S02["SPEC 02: Design System Sertao Encontra a Rua"]
    S03["SPEC 03: Layout, Nav Mobile Thumb-Zone, Footer & SEO"]
    S04["SPEC 04: Dados Reais, Content Layer & Pipeline Midia"]
    S05["SPEC 05: Landing Page Home ECOB (8 Dobras)"]
    S06["SPEC 06: Arquivo Vivo (/acervo) + VideoFacade + Lightbox"]
    S07["SPEC 07: Modalidades, /programacao & /sobre"]
    S08["SPEC 08: 100% Dark Street, Midia HD WebP & /programacao Enxuta"]
    S09["SPEC 09: Carrossel Hero Mobile-First WAI-ARIA"]
    S10["SPEC 10: /acervo Historia Viva 2017-2020 + Proxima Edicao"]
    S11["SPEC 11: Transicao para /modalidades + Redirects 301"]
    S12["SPEC 12: Auditoria Multiagente 4G, WCAG, SEO & Higiene"]

    S01 --> S02
    S01 --> S04
    S02 --> S03
    S03 --> S05
    S04 --> S05
    S03 --> S06
    S04 --> S06
    S03 --> S07
    S04 --> S07
    S05 --> S08
    S06 --> S08
    S07 --> S08
    S08 --> S09
    S08 --> S10
    S08 --> S11
    S09 --> S12
    S10 --> S12
    S11 --> S12
```

### Onda 1 — Fundação & Confiabilidade (`SPEC 01` -> `SPEC 02` -> `SPEC 03`)
- **Meta:** Destravar o build de produção Astro 7/Vite 8, alinhar deploy SSG puro no Cloudflare, habilitar testes semânticos reais (`renderAstro` + `@testing-library/dom`), instaurar o Design System *"Sertão Encontra a Rua"* e entregar a casca mobile-first acessível (Header + Bottom Bar + Footer real + SEO/JSON-LD).

### Onda 2 — Verdade Cultural & Vitrine Principal (`SPEC 04` -> `SPEC 05`)
- **Meta:** Erradicar 100% dos dados fictícios (`mock.ts`), catalogar e otimizar todos os registros históricos reais (2017–2020) via Content Layer API + `astro:assets` + posters WebP dos MP4, e lançar a nova Home de 8 dobras com identidade visceral do ECOB.

### Onda 3 — Arquivo Vivo & Páginas Temáticas (`SPEC 06` & `SPEC 07`)
- **Meta:** Entregar o Arquivo Vivo (`/acervo` e `/acervo/[year]`) com filtros em URL, `VideoFacade`, Lightbox acessível + Web Share API e as rotas temáticas (`/modalidades`, `/programacao`, `/sobre`).

### Onda 4 — Refinamento Visual 100% Dark Street & Mídia HD (`SPEC 08`)
- **Meta:** Consolidar a estética **100% Dark Street** (zero `bg-lambe`), corrigir EXIF de 2020, curar capas HD WebP (`quality >= 86`), desativar `devToolbar` e tornar `/programacao` enxuta em modo `acervo_preparacao` (59 registros reais: 45 fotos + 14 vídeos).

### Onda 5 — Evolução Editorial & Auditoria Multiagente (`SPEC 09` -> `SPEC 12`)
- **Meta:** Entregar o carrossel fotográfico WAI-ARIA no Hero (`SPEC 09`), transformar `/acervo` em História Viva cronológica `2017–2020 + Próxima Edição` (`SPEC 10`), consolidar `/modalidades` (`SPEC 11`) e eliminar todos os gargalos de Performance 4G, WCAG 2.1 AA/AAA, SEO e código legado auditados (`SPEC 12`).

### Onda 6 — Histórias Completas por Edição (`SPEC 14` -> `SPEC 17`)
- **Meta:** Transformar os 4 artefatos históricos reais (`.gemini/docs/artefacts/2017.md`–`2020.md`) em 4 páginas dedicadas (`/historia/2017`, `/historia/2018`, `/historia/2019`, `/historia/2020`) com narrativa cronológica em 3 momentos, fachadas YouTube/MP4 sob demanda, pódios oficiais (2019 e 2020), relíquias de cartaz/programação e apoiadores (2018–2020) e 72 registros reais catalogados (58 fotos + 14 vídeos).
