# Master Plan — Transição para Spec-Driven Development (SDD)

> **AVISO DE TRANSIÇÃO ARQUITETURAL:** O planejamento inicial baseado em prompts/planos genéricos (`plan-01.md` a `plan-06.md` em `.gemini/docs/plans/`) foi **encerrado e arquivado como registro histórico**.
>
> A partir desta reestruturação, **a Fonte Única da Verdade (SSOT) e o Roadmap Oficial do projeto ECOB** vivem exclusivamente em:
> - **[.gemini/docs/spec/README.md](./spec/README.md)** — Índice mestre, fluxo oficial SDD + TDD e **Roadmap em 3 Ondas (Waves)** (`SPEC 01` a `SPEC 07`).
> - **[.gemini/docs/spec/brainstorm-referencias.md](./spec/brainstorm-referencias.md)** — Auditoria técnica do repositório, benchmarks (Astro GitHub + Hip Hop/Eventos Culturais) e Decisões Arquiteturais (ADRs 01–07).
> - **[.gemini/docs/spec/spec-model.md](./spec/spec-model.md)** — Template oficial para todas as especificações do projeto.

---

## Por que migramos dos Planos Legados (`plan-01`..`plan-06`) para SDD?

A auditoria do ciclo legado revelou lacunas causadas pela ausência de especificações contratuais verificáveis:
1. **Regressão de build silenciosa:** `npm run build` quebrou por conflito `astro@7.2.4` × `overrides.vite@^7.3.1` e desalinhamento `wrangler.jsonc` SSR vs SSG.
2. **Deriva de identidade cultural:** O site exibiu `mock.ts` com dados inventados ("15ª Edição", "Forró Pé de Serra", Unsplash), ignorando o acervo real de 67 arquivos (2017–2020) de Breaking, Free Step e Cultura Hip Hop.
3. **TDD acoplado a classes CSS:** Ausência de `happy-dom` e `@testing-library/dom`, levando a testes frágeis com regex e `.toContain()`.

O novo fluxo **SDD + TDD Estrito (`Spec -> Branch -> Red -> Green -> Test & Build -> Refactor -> PR`)** elimina esses gargalos ao exigir invariantes explícitas (`I*`), regras testáveis (`R*`), seção `Fora do escopo` e gate duplo (`npm run test` + `npm run build`) em cada Spec.

---

## Histórico Legado (Arquivado — Não Executar)
Os arquivos em `.gemini/docs/plans/plan-01.md` a `plan-06.md` e `.gemini/docs/mobile_responsiveness_plan.md` são mantidos apenas para histórico do repositório:
1. ~~**Plan 01 (Legado):**~~ Inicialização Astro/Vitest/Tailwind -> *Substituído por `SPEC 01`*.
2. ~~**Plan 02 (Legado):**~~ Design System inicial -> *Substituído por `SPEC 02` ("Sertão Encontra a Rua")*.
3. ~~**Plan 03 (Legado):**~~ Arquitetura base Header/Footer/Layout -> *Substituído por `SPEC 03` (Thumb-Zone + SEO/JSON-LD + Footer real)*.
4. ~~**Plan 04 (Legado):**~~ Páginas com `mock.ts` -> *Substituído por `SPEC 04`, `SPEC 05`, `SPEC 06` e `SPEC 07` com dados e mídias reais*.
5. ~~**Plan 05 (Legado):**~~ Refinamento visual isolado -> *Incorporado nativamente em cada Spec desde o Dia 1*.
6. ~~**Plan 06 (Legado):**~~ Release e deploy -> *Incorporado à Onda 3 e Cloudflare Workers Static Assets (`SPEC 01` + `README.md`)*.

---

## Gargalos Técnicos Monitorados Permanentemente
- **Context Window no TDD:** Executar Vitest de forma objetiva e focar falhas reais via `renderAstro()` + `@testing-library/dom`.
- **Acoplamento em TDD de UI:** Testar contratos semânticos, acessibilidade (`getByRole`, `getByLabelText`, `aria-current`, `<details>`, `<dialog>`) e integridade de dados — nunca listas de classes Tailwind.
- **Isolamento de Branches:** Cada Spec (`01` a `07`) corresponde a uma branch dedicada a partir de `develop`, evitando conflitos de merge e facilitando code review incremental.
