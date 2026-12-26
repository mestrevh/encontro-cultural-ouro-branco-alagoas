# Spec-Driven Development (SDD) Mandatory Rules

1. **Spec Antes de Código (Regra Inegociável):**
   - Nenhuma nova funcionalidade, página, componente de domínio ou refatoração estrutural em `frontend/src/` pode ser codificada sem uma Spec correspondente em `.gemini/docs/spec/`.
   - O diretório `.gemini/docs/spec/` é a **Fonte Única da Verdade (SSOT)** do projeto.

2. **Formato Obrigatório (`spec-model.md`):**
   - Toda Spec DEVE seguir `.gemini/docs/spec/spec-model.md`, contendo obrigatoriamente:
     - Cabeçalho de metadados (`Status`, `Onda / Prioridade`, `Dependências`, `Branch sugerida`, `Arquivos-alvo`).
     - `Objetivo`, `Entidades`, `Pré-condições (PC*)`, `Regras (R*)`, `Exemplo / User stories (E*)`, `Invariantes (I*)`, `Plano TDD & Critérios de Aceite (T*)` e `Fora do escopo`.

3. **Rastreabilidade Spec -> Testes (SDD + TDD):**
   - Cada regra (`R*`) e invariante (`I*`) crítica da Spec DEVE corresponder explicitamente a pelo menos um teste automatizado no Vitest (`frontend/src/**/*.spec.ts`).
   - Nenhum teste deve inventar comportamento contraditório à Spec. Se uma descoberta técnica exigir mudança de contrato, **atualize a Spec primeiro** no mesmo PR e justifique a alteração.

4. **Respeito Estrito ao "Fora do escopo":**
   - Tudo que estiver listado em `## Fora do escopo` da Spec é explicitamente proibido durante aquela execução.
   - Evite *scope creep*, dependências desnecessárias e edições oportunistas em arquivos fora de `Arquivos-alvo`.

5. **Respeito às Dependências entre Specs:**
   - Antes de iniciar a Spec `NN`, verifique no cabeçalho `Dependências` e em `.gemini/docs/spec/README.md` se todas as Specs pré-requisito já estão mescladas em `develop`.

6. **Verdade Cultural e Zero Dados Fictícios:**
   - Specs e implementações do ECOB NUNCA devem introduzir eventos, atrações, patrocinadores, datas ou imagens de banco genérico (ex: Unsplash, Forró fictício). Estados pendentes devem ser modelados com transparência (`acervo_preparacao` vs `edicao_anunciada`).

7. **Mobile-First Obrigatório em Toda Spec de Interface:**
   - O público-alvo acessa majoritariamente pelo celular (`360px–430px` em redes 4G). Toda Spec e implementação de UI DEVE projetar primeiro para smartphone (base sem prefixo -> `sm:`/`md:`/`lg:`, navegação na zona do polegar, alvos táteis `>= 48px`, zero overflow horizontal e mídia leve sob demanda).
