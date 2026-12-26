# Test-Driven Development (TDD) Rules — Integrado ao SDD

1. **Fluxo Estrito SDD + TDD para Execução de Specs:**
   Dentro da execução de qualquer Spec (`.gemini/docs/spec/NN-*.md`), siga rigorosamente a sequência:
   - **Passo 0: Leitura da Spec (SDD):** Identifique todas as Regras (`R*`), User Stories (`E*`), Invariantes (`I*`) e critérios `T*` da Spec alvo.
   - **Passo 1: Cria os Testes (Red):** Escreva testes unitários ou de integração **antes** de qualquer código funcional (`*.spec.ts` ou `*.test.ts`), mapeando diretamente os IDs `R*`/`E*`/`I*` da Spec.
   - **Passo 2: Faça o Código (Green):** Escreva a implementação mínima necessária dentro do escopo da Spec para fazer os testes passarem.
   - **Passo 3: Execute Testes + Build:** Valide ambos os comandos no diretório `frontend/`:
     ```bash
     cd frontend
     npm run test
     npm run build
     ```
   - **Passo 4: Validação Total & Refactor:** Se houver falhas em testes ou build, corrija até que 100% dos testes passem e o build estático conclua com 0 erros. Refatore mantendo testes e build verdes.
   - **Passo 5: Finalização com Pull Request:** Apenas após testes e build aprovados, commite com credenciais `mestrevh`, faça push da branch e abra Pull Request para `develop`.

2. **Renderização Real & Testing Library (Acessibilidade Primeiro):**
   - Para componentes e páginas `.astro`, utilize o helper `renderAstro()` (`frontend/src/test/render-astro.ts` baseado em `experimental_AstroContainer` + `happy-dom` + `@testing-library/dom`).
   - **Use:** `getByRole`, `getByLabelText`, `getByText`, `getByAltText`, `queryByRole`.
   - **Evite:** regex sobre strings cruas de HTML, asserções acopladas a nomes de classes utilitárias Tailwind e `getByTestId` (exceto quando não houver alternativa semântica).

3. **Cobertura Obrigatória:**
   - Componentes de interface (`components/`), seções (`sections/`), páginas (`pages/`), módulos vanilla TS client-side (`lib/`), schemas Zod e integridade de mídia (`data/`) devem estar cobertos por testes automatizados via Vitest.

4. **Isolamento:**
   - Teste cada componente e módulo isoladamente, simulando APIs do navegador (`navigator.share`, `navigator.clipboard`, `history.replaceState`) via `vi.fn()` / `happy-dom` quando apropriado.
