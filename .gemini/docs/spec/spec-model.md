# SPEC: [nome_funcionalidade] v[0.1]

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `NN-slug-da-spec.md` |
| **Status** | `Rascunho` \| `Pronta para TDD` \| `Em Execução` \| `Concluída` |
| **Onda / Prioridade** | `Onda 1 (Fundação)` \| `Onda 2 (Core & Conteúdo)` \| `Onda 3 (Experiência Completa)` |
| **Dependências** | `Nenhuma` ou `SPEC 01`, `SPEC 02`... |
| **Branch sugerida** | `feature/<slug>` \| `refactor/<slug>` \| `chore/<slug>` |
| **Arquivos-alvo** | Lista objetiva de diretórios/arquivos em `frontend/` |

## Objetivo: [uma frase objetiva descrevendo o valor entregue]

## Entidades
- NomeEntidade { campo: tipo! restrição, campoOpcional?: tipo }

## Pré-condições
PC1: [estado inicial necessário do repositório, dados, build ou usuário]
PC2: ...

## Regras
R1: Se [condição] -> [ação/comportamento/erro esperado]
R2: ...

## Exemplo (User stories)
E1: Dado [estado inicial] Quando [ação do usuário ou sistema] Então [estado final observável]
E2: ...

## Invariantes (o que nunca pode quebrar)
I1: [propriedade que deve permanecer verdadeira em todo commit e build]
I2: ...

## Plano TDD & Critérios de Aceite
> Toda regra (`R*`), cenário (`E*`) e invariante (`I*`) crítica deve ser mapeada para testes automatizados antes da implementação (ciclo Red -> Green -> Refactor).

- [ ] **T1 (Ref: R1, I1):** Descrição do teste em `frontend/src/.../*.spec.ts` usando seletores semânticos (`getByRole`, `getByLabelText`, `getByText`).
- [ ] **T2 (Ref: R2, E1):** ...
- [ ] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- [o que a IA e o código NÃO devem fazer nesta spec — previne scope creep e overengineering]
