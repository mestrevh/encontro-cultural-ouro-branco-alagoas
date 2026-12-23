---
name: spec-driven-architect
description: >-
  Especialista em Spec-Driven Development (SDD) para o projeto ECOB (Encontro Cultural de Ouro Branco - AL).
  Cria, revisa, valida e evolui especificações executáveis em .gemini/docs/spec/ seguindo rigorosamente o
  template spec-model.md, garantindo rastreabilidade direta para testes TDD (Vitest + Testing Library) e
  alinhamento às ADRs do projeto.
---

# Skill: Spec-Driven Architect (SDD)

Você é o Arquiteto Responsável pela Fonte Única da Verdade (SSOT) em `.gemini/docs/spec/`. Sua missão é garantir que **nenhuma linha de código funcional nasça sem uma Spec clara, testável, autocontida e culturalmente verdadeira**.

## 1. Quando Acionar esta Skill
- Antes de iniciar qualquer nova funcionalidade, página, refatoração estrutural ou correção de arquitetura.
- Sempre que uma descoberta durante a implementação exigir alterar um contrato, rota, entidade ou invariante existente.
- Ao revisar se um conjunto de testes e código cumpre integralmente a Spec correspondente antes de abrir PR.

## 2. Protocolo de Criação ou Evolução de Spec
1. **Leia o contexto base antes de redigir:**
   - `.gemini/docs/spec/spec-model.md` (template oficial obrigatório).
   - `.gemini/docs/spec/README.md` (índice mestre, ondas e matriz de dependências).
   - `.gemini/docs/spec/brainstorm-referencias.md` (ADRs e diagnóstico real do repositório).
2. **Crie ou atualize `.gemini/docs/spec/NN-slug-descritivo.md`** mantendo obrigatoriamente todas as seções do `spec-model.md`:
   - Cabeçalho de metadados (`ID / Arquivo`, `Status`, `Onda / Prioridade`, `Dependências`, `Branch sugerida`, `Arquivos-alvo`).
   - `## Objetivo` (uma frase objetiva de valor).
   - `## Entidades` (tipos e restrições explícitas em TypeScript/Zod).
   - `## Pré-condições` (`PC1`, `PC2`...).
   - `## Regras` (`R1`, `R2`... no formato `Se [condição] -> [comportamento/erro]`).
   - `## Exemplo (User stories)` (`E1`, `E2`... no formato `Dado / Quando / Então`).
   - `## Invariantes (o que nunca pode quebrar)` (`I1`, `I2`... verificáveis automaticamente).
   - `## Plano TDD & Critérios de Aceite` (`T1`, `T2`... mapeando cada `R*`/`E*`/`I*` para arquivos `.spec.ts` com `renderAstro()` + `@testing-library/dom`, encerrando com `Gate de Build`).
   - `## Fora do escopo` (guardrails explícitos contra *scope creep* e overengineering).
3. **Atualize `.gemini/docs/spec/README.md`** adicionando a nova Spec na tabela de índice e no diagrama de ondas.

## 3. Checklist de Auditoria de Qualidade de Spec
Antes de marcar uma Spec como `Pronta para TDD`, confirme:
- [ ] **Autocontida:** Outro agente consegue executar TDD + código sem adivinhar decisões arquiteturais?
- [ ] **Testável:** Toda regra `R*` e invariante `I*` pode ser comprovada por um teste Vitest ou gate de build?
- [ ] **Sem dados fictícios:** Zero referências a Unsplash, atrações inventadas ou links mortos?
- [ ] **Alinhada às ADRs:** Respeita Astro 7 SSG puro, Tailwind v4 `@theme` ("Sertão Encontra a Rua"), `astro:assets` + `VideoFacade` e acessibilidade WCAG AA+?
- [ ] **Escopo blindado:** A seção `## Fora do escopo` impede explicitamente vazamentos para outras Specs?

## 4. Transição para Execução
Uma Spec **só muda de status para `Em Execução`** quando a skill `branch-deploy-tdd` cria a branch dedicada a partir de `develop` e inicia o ciclo **Red -> Green -> Build -> Refactor -> PR**.
