---
name: branch-deploy-tdd
description: >-
  Orquestra a execução completa de Specs (SDD) seguindo o workflow Branch Deploy + TDD Estrito:
  validação da Spec em .gemini/docs/spec/ -> criação de branch dedicada a partir de develop ->
  ciclo estrito de TDD (Red -> Green -> Vitest + Astro Build -> Refactor) -> abertura de Pull Request
  para develop utilizando as credenciais mestrevh.
---

# Skill: Branch Deploy & SDD + TDD Spec Runner

Esta skill define e orquestra o ciclo de vida obrigatório para executar qualquer Spec em `.gemini/docs/spec/` no projeto Encontro Cultural de Ouro Branco - AL (ECOB).

## 0. Validação da Spec (SDD — Pré-requisito Bloqueante)
**Regra:** Nenhuma alteração de código em `frontend/src/` começa sem uma Spec aprovada.
1. Localize e leia integralmente a Spec alvo em `.gemini/docs/spec/NN-*.md`.
2. Verifique em `.gemini/docs/spec/README.md` se todas as **Dependências** listadas na Spec já estão concluídas e mescladas em `develop`.
3. Se a demanda ainda não possuir Spec, invoque primeiro a skill `spec-driven-architect` para redigi-la no padrão `spec-model.md`.
4. Extraia o checklist de **Regras (`R*`)**, **User Stories (`E*`)**, **Invariantes (`I*`)**, **Plano TDD (`T*`)** e **Fora do escopo** antes de abrir a branch.

## 1. Verificação de Credenciais Git
Antes de qualquer operação no repositório, garanta que as credenciais locais estejam configuradas:
```bash
git config --local user.name "mestrevh"
git config --local user.email "victor-torugo@hotmail.com"
```
Valide com `git config --local -l`.

## 2. Registro do Prompt do Usuário
Verifique se o prompt recebido já foi salvo em `.gemini/prompts/<N>.md`. Caso contrário, identifique o próximo número sequencial e salve-o imediatamente com o texto original integral.

## 3. Workflow Branch Deploy (Criação de Branch para a Spec)
**Regra:** Nenhuma alteração é feita diretamente em `main` ou `develop`.
1. Garanta que a working tree esteja limpa ou arquivada:
   ```bash
   git status
   ```
2. Sincronize com a branch `develop`:
   ```bash
   git checkout develop
   git pull origin develop
   ```
3. Crie a branch sugerida no cabeçalho da Spec:
   ```bash
   git checkout -b feature/spec-NN-<slug> # ou chore/, refactor/, bugfix/
   ```

## 4. Ciclo Estrito de TDD (Spec -> Red -> Green -> Build -> Refactor)
Durante a execução da Spec:

### Passo A: Cria os Testes a partir da Spec (Red)
- Traduza cada `T*`, `R*`, `E*` e `I*` da Spec em testes unitários/integração **antes** do código funcional.
- Local: `frontend/src/**/*.spec.ts` ou `*.test.ts`.
- Utilize `renderAstro()` (`AstroContainer` + `happy-dom` + `@testing-library/dom`) priorizando seletores semânticos (`getByRole`, `getByLabelText`, `getByText`, `getByAltText`).
- Execute `cd frontend && npm run test` e confirme que os novos testes falham pelo motivo certo (Red).

### Passo B: Faça o Código Mínimo (Green)
- Escreva estritamente a implementação necessária dentro de `Arquivos-alvo` da Spec para satisfazer os testes.
- Respeite rigorosamente `## Fora do escopo`, TypeScript estrito, Tailwind CSS v4 (`@theme` "Sertão Encontra a Rua"), zero `style="..."` inline e acessibilidade WCAG AA+.

### Passo C: Execute Testes + Build de Produção (Gate Obrigatório)
- Execute **ambos** os comandos no diretório `frontend/`:
  ```bash
  cd frontend
  npm run test
  npm run build
  ```
- **Gate:** 100% dos testes devem passar **E** `npm run build` deve gerar `./dist` com `0` erros.

### Passo D: Refatoração & Auditoria de Spec (Refactor)
- Limpe duplicações, refine tipagens e confira item a item o `Plano TDD & Critérios de Aceite` da Spec.
- Atualize o campo `Status` da Spec (e a linha correspondente em `.gemini/docs/spec/README.md`) se concluída.
- Re-execute `npm run test` e `npm run build` após a refatoração para certificar 100% verde.

## 5. Finalização da Spec & Abertura de Pull Request
Quando todos os critérios de aceite da Spec estiverem satisfeitos:
1. Revise as alterações com `git status` e `git diff`.
2. Realize commits atômicos semânticos (Conventional Commits):
   ```bash
   git add <arquivos>
   git commit -m "<tipo>(spec-NN): <descrição clara>"
   ```
3. Envie a branch para o repositório remoto:
   ```bash
   git push -u origin <nome-da-branch>
   ```
4. Crie o Pull Request direcionado para a branch `develop`:
   ```bash
   gh pr create --base develop --head <nome-da-branch> --title "<tipo>(spec-NN): <título da spec>" --body "<resumo das regras R*/I* atendidas, cobertura de testes e resultado de npm run build>"
   ```
5. Apresente o link do Pull Request criado e o relatório objetivo ao usuário.
