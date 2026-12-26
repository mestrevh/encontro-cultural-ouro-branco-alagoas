# Contexto do Projeto — ECOB (Encontro Cultural de Ouro Branco - AL)

## Identidade
Portal oficial e Arquivo Vivo **estritamente Mobile-First** do **Encontro Cultural de Ouro Branco - Alagoas (ECOB)** — celebrando **Breaking, Free Step e Cultura Hip Hop** no Sertão Alagoano.
- **Prioridade Mobile-First Inegociável:** O público-alvo acessa majoritariamente pelo **celular (360px–430px em 4G)**. Toda Spec, componente, página e teste DEVE ser concebido primeiro para smartphones (layout base 1 coluna sem prefixo -> `sm:`/`md:`/`lg:`, navegação na zona do polegar, alvos táteis `>= 48px`, zero overflow horizontal, fotos AVIF/WebP otimizadas e vídeos MP4 carregados apenas sob demanda).
- **Direção de Arte:** *"Sertão Encontra a Rua — 100% Dark Street"* (*Sol de barro, piso de rua, batida no sertão*) — estética 100% escura quente de alto contraste (`asfalto`/`pedra`/`grafite` com acentos `ouro`, `terracota` e `mandacaru`, sem faixas claras bege), fotografia real HD limpa como protagonista, foco extremo em UX/UI mobile 4G, acessibilidade WCAG AA/AAA e verdade cultural (zero dados fictícios; próxima edição mantida em modo honesto *"Próxima Edição em Preparação"* até anúncio oficial).

## Arquitetura
- **Framework:** Astro 7 (SSG puro focado em performance máxima; ilhas vanilla TS apenas onde necessário — zero frameworks pesados).
- **Estilização:** Tailwind CSS v4 (`@theme` em `frontend/src/styles/global.css`, tokens semânticos HSL "Sertão Encontra a Rua").
- **Tipografia:** Astro 7 Fonts API self-hosted (`Big Shoulders Display`, `Plus Jakarta Sans`, `JetBrains Mono`).
- **Linguagem:** TypeScript estrito (`astro/tsconfigs/strict` + alias `@/*`).
- **Dados & Mídia:** Astro Content Layer API (`src/content.config.ts` + Zod), imagens otimizadas via `astro:assets` (`src/assets/media/`) e vídeos MP4 (`< 25 MiB`) sob demanda via `VideoFacade` (`public/media/`).
- **Testes:** Vitest + `happy-dom` + `@testing-library/dom` (`renderAstro()` — SDD + TDD são estritamente obrigatórios).
- **Deploy:** Cloudflare Workers Static Assets (`output: 'static'`, `./dist`, sem SSR/KV).
- **Diretório de código:** `frontend/`
- **Fonte Única da Verdade (SSOT):** `.gemini/docs/spec/`

---

## 1. Registro Obrigatório de Prompts
- **Regra:** Todo prompt enviado pelo usuário DEVE ser salvo no histórico em `.gemini/prompts/<N>.md`.
- **Sequência:** O arquivo deve seguir a numeração incremental sequencial (`1.md`, `2.md`, ..., `15.md`, `16.md`, etc.).
- **Conteúdo:** O arquivo deve conter exatamente o texto original do prompt enviado pelo usuário.

---

## 2. Credenciais Git do Projeto
Todas as operações Git (commits, tags, pushes, PRs) dentro deste projeto DEVEM utilizar estritamente as credenciais:
- **User:** `mestrevh`
- **Email:** `victor-torugo@hotmail.com`

Configuração local obrigatória no repositório:
```bash
git config --local user.name "mestrevh"
git config --local user.email "victor-torugo@hotmail.com"
```

---

## 3. Spec-Driven Development (SDD) — Regra de Ouro
- **Nenhuma funcionalidade, página ou refatoração em `frontend/src/` pode ser implementada sem uma Spec correspondente em `.gemini/docs/spec/`.**
- Todas as Specs DEVEM seguir o template oficial em `.gemini/docs/spec/spec-model.md` (`Objetivo`, `Entidades`, `Pré-condições`, `Regras R*`, `Exemplo E*`, `Invariantes I*`, `Plano TDD & Critérios de Aceite`, `Fora do escopo`).
- Consulte o índice mestre e o roadmap em ondas em `.gemini/docs/spec/README.md` e as decisões arquiteturais (ADRs) em `.gemini/docs/spec/brainstorm-referencias.md`.
- Respeite rigorosamente a seção `## Fora do escopo` de cada Spec para evitar *scope creep*.

---

## 4. Workflow Branch Deploy para Execução de Specs
- **Regra Geral:** NUNCA commitar ou fazer alterações de código diretamente nas branches `main` ou `develop`.
- **Criação de Branch para a Spec:** Toda execução de Spec DEVE iniciar com a criação de uma nova branch ramificada de `develop`:
  ```bash
  git checkout develop
  git pull origin develop
  git checkout -b feature/spec-NN-<slug> # ou chore/, refactor/, bugfix/
  ```
- Todas as alterações, testes e arquivos da Spec devem ser trabalhados isoladamente dentro dessa branch dedicada.

---

## 5. Ciclo SDD + TDD Estrito (Spec -> Red -> Green -> Build -> Refactor)
Para executar qualquer Spec em `.gemini/docs/spec/NN-*.md`, siga rigorosamente os passos:

1. **Valide ou crie a Spec (SDD):**
   - Leia integralmente a Spec em `.gemini/docs/spec/NN-*.md` (e verifique se suas dependências já estão concluídas em `develop`).
   - Se for uma demanda nova sem Spec, crie primeiro a Spec seguindo `.gemini/docs/spec/spec-model.md` e aguarde aprovação antes de tocar em `frontend/src/`.
2. **Crie os testes a partir da Spec (Red):**
   - Traduza as Regras (`R*`), User Stories (`E*`) e Invariantes (`I*`) em testes automatizados **antes** do código funcional.
   - Localização: `frontend/src/**/*.spec.ts` ou `*.test.ts`.
   - Utilize `renderAstro()` (`AstroContainer` + `happy-dom` + `@testing-library/dom`) e seletores semânticos orientados a acessibilidade (`getByRole`, `getByLabelText`, `getByText`, `getByAltText`).
3. **Implemente o código mínimo (Green):**
   - Desenvolva apenas o código necessário em Astro/TypeScript/Tailwind v4 para atender aos requisitos da Spec e fazer os testes passarem.
4. **Execute Testes + Build de Produção:**
   - Valide **ambos** os gates no diretório `frontend/`:
     ```bash
     cd frontend
     npm run test
     npm run build
     ```
5. **Refatore & Commite:**
   - Refatore mantendo 100% dos testes verdes e `npm run build` com 0 erros.
   - Atualize o status da Spec para `Concluída` (se aplicável).
   - Faça commits semânticos atômicos seguindo Conventional Commits (`feat:`, `fix:`, `test:`, `refactor:`, `chore:`, `docs:`).

---

## 6. Finalização da Spec com Pull Request
Após a aprovação integral dos testes (`npm run test`) e do build estático (`npm run build`):
1. Confirme que todos os arquivos modificados e testes estão commitados com as credenciais locais (`mestrevh` / `victor-torugo@hotmail.com`).
2. Faça o push da branch para o origin:
   ```bash
   git push -u origin <nome-da-branch>
   ```
3. Crie um **Pull Request** apontando para `develop`:
   ```bash
   gh pr create --base develop --head <nome-da-branch> --title "<tipo>(spec-NN): <título da spec>" --body "<resumo das regras implementadas, cobertura de testes e evidência de build>"
   ```
4. A Spec é dada como concluída após a abertura bem-sucedida do Pull Request e o relato objetivo ao usuário.

---

## Execução via Antigravity CLI, Rules & Skills
- **Rules obrigatórias (`.gemini/rules/`):**
  - `sdd-mandatory.md` — Governança Spec-Driven Development.
  - `tdd-mandatory.md` — Ciclo Red/Green/Refactor com Vitest + Testing Library.
  - `tailwind-responsive-rules.md` — Tailwind CSS v4 `@theme`, paleta "Sertão Encontra a Rua" e acessibilidade mobile.
  - `astro-best-practices.md` — TypeScript first, SSG, zero bloat JS, `<Picture />`.
  - `git-flow-rules.md` — Branch protection, credenciais `mestrevh`, Conventional Commits e PR para `develop`.
- **Skills (`.gemini/skills/`):**
  - `spec-driven-architect`: Cria, revisa e audita Specs no padrão `.gemini/docs/spec/spec-model.md`.
  - `branch-deploy-tdd`: Orquestra o ciclo completo (`Spec -> Branch -> TDD -> Build -> PR`).
  - `prompt-recorder`: Garante o salvamento dos prompts em `.gemini/prompts/`.
  - `git-flow-manager`: Garante regras de versionamento e credenciais.
  - `tdd-vitest-runner`: Executa e audita a suíte Vitest + Testing Library.
  - `astro-component-builder`, `tailwind-styler`, `ux-ui-reviewer`: Construção e revisão de código.
