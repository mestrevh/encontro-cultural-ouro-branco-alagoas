# SPEC: Infraestrutura, Build Astro 7/Vite 8, Testes Semânticos & Deploy Cloudflare SSG v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `01-infraestrutura-build-testes-deploy.md` |
| **Status** | `Pronta para TDD` |
| **Onda / Prioridade** | `Onda 1 (Fundação — Crítica / Bloqueante)` |
| **Dependências** | `Nenhuma` |
| **Branch sugerida** | `chore/spec-01-infra-build-tdd` |
| **Arquivos-alvo** | `frontend/package.json`, `frontend/astro.config.mjs`, `frontend/wrangler.jsonc`, `frontend/tsconfig.json`, `frontend/vitest.config.ts`, `frontend/public/_headers`, `frontend/src/pages/404.astro`, `frontend/src/test/render-astro.ts`, `frontend/src/test/infra.spec.ts` |

## Objetivo: Destravar o build estático de produção do Astro 7.2.4 com Vite 8, alinhar o deploy para Cloudflare Workers Static Assets (SSG puro) e estabelecer a base real de testes com `happy-dom` e `@testing-library/dom`.

## Entidades
- BuildConfig { astroVersion: string! (^7.2.4), viteVersion: string! (^8.0.13 sem override v7), output: 'static'!, site: URL!, integrations: ['@astrojs/sitemap'] }
- WranglerStaticConfig { name: string!, compatibility_date: string!, assets: { directory: './dist'!, html_handling: 'auto-trailing-slash'!, not_found_handling: '404-page'! } }
- HttpSecurityHeaders { pathPattern: string!, headers: Record<string, string>! }
- AstroTestHarness { renderAstro: (Component, options?) => Promise<{ container: HTMLElement, html: string, queries: BoundFunctions }> }

## Pré-condições
PC1: O repositório está na branch `develop` atualizada e uma nova branch `chore/spec-01-infra-build-tdd` foi criada a partir dela.
PC2: Atualmente `cd frontend && npm run build` falha devido a `"overrides": { "vite": "^7.3.1" }` em `frontend/package.json` conflitando com `astro@7.2.4`.
PC3: Os 15 testes legados em `frontend/src/` passam antes da alteração e não devem ser regredidos durante a migração da infraestrutura.

## Regras
R1: Se `"overrides": { "vite": ... }` existir em `frontend/package.json` -> remover o override e reinstalar dependências para resolver `vite@^8.0.13` exigido pelo Astro 7.2.4.
R2: Se `@astrojs/cloudflare` estiver em `frontend/package.json`, ou `main` / `kv_namespaces` (`SESSION`) estiverem em `frontend/wrangler.jsonc` -> remover todos os vestígios de SSR/KV e configurar `wrangler.jsonc` para Cloudflare Workers Static Assets puro (`assets.directory: "./dist"`, `html_handling: "auto-trailing-slash"`, `not_found_handling: "404-page"`).
R3: Se `frontend/astro.config.mjs` não definir `site` e `@astrojs/sitemap` -> configurar `site` oficial do projeto (ex: `https://encontroculturalob.com.br` ou domínio configurável via variável de ambiente `SITE_URL` com fallback seguro HTTPS) e registrar `sitemap()`.
R4: Se `frontend/tsconfig.json` não definir `baseUrl` e path aliases -> configurar `"@/*": ["src/*"]` (e remover referência órfã a `./worker-configuration.d.ts` se inexistente) garantindo resolução consistente no TypeScript, Astro e Vitest.
R5: Se um arquivo estático em `/_astro/*` ou rota HTML for servido em produção -> `frontend/public/_headers` deve definir `Cache-Control: public, max-age=31536000, immutable` para `/_astro/*` e headers de segurança (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`) para `/*`.
R6: Se um usuário acessar uma URL inexistente -> `frontend/src/pages/404.astro` deve gerar `dist/404.html` com mensagem clara em português, status visual compatível e link funcional de retorno para `/` e `/acervo`.
R7: Se testes de componentes Astro forem escritos -> `happy-dom` e `@testing-library/dom` devem estar instalados em `devDependencies`, e `frontend/src/test/render-astro.ts` deve encapsular `experimental_AstroContainer.create()` + `Window` do `happy-dom` + `within(document.body)` retornando queries semânticas (`getByRole`, `getByLabelText`, `getByText`, `getByAltText`).
R8: Se `frontend/src/pages/__tests__/*.spec.ts` ou testes de componentes existirem -> a configuração de `frontend/vitest.config.ts` deve suportar testes com `renderAstro()` sem quebrar os 15 testes já existentes.

## Exemplo (User stories)
E1: Dado o repositório clonado em `frontend/` Quando executo `npm run build` Então o Astro compila 100% estaticamente com Vite 8 sem erros, gerando `dist/index.html`, `dist/404.html` e `dist/sitemap-index.xml`.
E2: Dado o utilitário `renderAstro` em `frontend/src/test/render-astro.ts` Quando um teste renderiza `404.astro` Então `getByRole('heading', { level: 1 })` e `getByRole('link', { name: /início|voltar/i })` encontram os elementos reais no DOM sem uso de regex de HTML bruto.
E3: Dado o arquivo `frontend/wrangler.jsonc` Quando inspecionado pelo teste de contrato ou pelo CLI `wrangler` Então não contém `main` de servidor SSR nem binding `SESSION` KV, apenas `assets` apontando para `./dist`.

## Invariantes (o que nunca pode quebrar)
I1: `cd frontend && npm run test` DEVE retornar código de saída `0` com 100% dos testes aprovados.
I2: `cd frontend && npm run build` DEVE retornar código de saída `0` e gerar artefato estático puro (sem bundle de servidor SSR).
I3: O `wrangler.jsonc` NUNCA deve referenciar `@astrojs/cloudflare/entrypoints/server` nem `SESSION` KV enquanto a arquitetura permanecer SSG puro (ADR-01).
I4: O `tsconfig.json` DEVE estender `astro/tsconfigs/strict` e resolver imports `@/*` sem erro no `astro check` / TypeScript.

## Plano TDD & Critérios de Aceite
- [ ] **T1 (Ref: R1, R2, I3):** Teste de contrato em `frontend/src/test/infra.spec.ts` lendo `package.json` e `wrangler.jsonc` validando ausência de `overrides.vite`, ausência de `@astrojs/cloudflare`, ausência de `main` SSR / `kv_namespaces` e presença de `assets.directory === './dist'`, `not_found_handling === '404-page'` e `html_handling === 'auto-trailing-slash'`.
- [ ] **T2 (Ref: R4, I4):** Teste em `frontend/src/test/infra.spec.ts` validando `tsconfig.json` com `@/*` mapeado para `src/*` e um import via `@/` resolvendo normalmente no Vitest.
- [ ] **T3 (Ref: R5):** Teste em `frontend/src/test/infra.spec.ts` validando que `public/_headers` existe e define cache imutável para `/_astro/*` e headers mínimos de segurança para `/*`.
- [ ] **T4 (Ref: R6, R7, E2):** Teste em `frontend/src/pages/__tests__/404.spec.ts` utilizando `renderAstro(NotFoundPage)` + `@testing-library/dom` garantindo `getByRole('heading', { level: 1 })` e link de retorno para `/`.
- [ ] **T5 (Ref: R3, E1, I2):** Execução de `cd frontend && npm run build` confirmando geração de `dist/404.html`, `dist/sitemap-index.xml` e ausência de erros Vite/Astro.
- [ ] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Alterar o design visual, cores ou tipografia das páginas existentes (responsabilidade da `SPEC 02`).
- Redesenhar `Header`, `Footer` ou `Layout` completo (responsabilidade da `SPEC 03`).
- Remover `mock.ts`, alterar `edicoes.ts` ou mover as 67 mídias (responsabilidade da `SPEC 04`).
- Configurar Cloudflare R2, D1 ou qualquer função server-side/Worker dinâmico.
