# SPEC 27 — Simplificação da Página `/modalidades` (Hero 3 Linhas + Regras, Jurados e Campeões)

- **Status:** `Concluída`
- **Onda:** Onda 8 — Simplificação Editorial Anti-AI-Slop
- **Dependências:** `SPEC 19`, `SPEC 20`, `SPEC 21`
- **Branch:** `feature/spec-24-acervo-2020-historia-fluida`

---

## Objetivo
Simplificar a página `/modalidades` removendo badges, textos longos e o bloco genérico de critérios de avaliação, substituindo por um hero direto em 3 linhas (`MODALIDADES` / `ENCONTRO CULTURAL` / `OURO BRANCO - ALAGOAS`) com os 2 botões de navegação rápida e um padrão uniforme e objetivo para `Breaking 1vs1` e `Breaking 2vs2`: texto introdutório curto + **Regras**, **Jurados** (`Em breve...` preparado para `Nome: estilo`) e **Campeões** (ano em branco + nome real + convite final).

---

## Entidades
- **Página:** `frontend/src/pages/modalidades.astro`.
- **Schema:** `createModalitySchema` em `frontend/src/lib/media-catalog.ts`.
- **Dados:** `frontend/src/content/modalities/breaking-1vs1.json` e `breaking-2vs2.json`.

---

## Pré-condições
- `SPEC 20` e `SPEC 21` concluídas (apenas `breaking-1vs1` e `breaking-2vs2`, sem Código da Roda).

---

## Regras (`R*`)

### R1 — Hero em 3 Linhas e Navegação Rápida
- Remover todos os `<Badge>` e o parágrafo descritivo do hero de `/modalidades`.
- Renderizar `<h1 id="modalidades-hero-heading">` centralizado em 3 linhas:
  1. `MODALIDADES` (branco `text-algodao`)
  2. `ENCONTRO CULTURAL` (dourado `text-ouro`)
  3. `OURO BRANCO - ALAGOAS` (dourado `text-ouro`)
- Manter logo abaixo os 2 botões de navegação (`Breaking 1vs1` → `#breaking-1vs1` e `Breaking 2vs2` → `#breaking-2vs2`, `min-h-12`).

### R2 — Schema Estendido para Jurados e Campeões
- Tornar `judgingCriteria` e `tagline` opcionais em `createModalitySchema` (`media-catalog.ts`).
- Adicionar `judges` (`{ name, style }[]`, default `[]`) e `champions` (`{ year, name }[]`, default `[]`).

### R3 — Mesmo Padrão Enxuto para Breaking 1vs1 e Breaking 2vs2
- Remover badges de card, `tagline`, bloco `Critérios de Avaliação` e botões redundantes do rodapé da seção.
- Exibir foto real + título + 1 frase introdutória curta + 3 seções:
  - **Regras:**
    - `1vs1`: `2 entradas alternadas`; `Respeitar o adversário — briga gera desclassificação`; `Se houver muitos competidores, a classificação será decidida na cypher`.
    - `2vs2`: `Precisa de 2 B-Boys ou B-Girls por dupla`; `2 entradas alternadas`; `Respeitar o adversário — briga gera desclassificação` (sem regra de cypher classificatória).
  - **Jurados:** exibe `Em breve...` quando vazio, ou `{name}: {style}` quando preenchido.
  - **Campeões:** lista os campeões reais (`2018` João Elmir, `2019` Bboy Clif, `2020` Bboy RafaBreak; `2019` Bboy Ciel & Bboy Jeferson, `2020` Bboy Caranguejo & Bboy Dinoloko (Aílon Silva)) com o ano em branco (`text-algodao`), encerrando com `Coloque seu nome na história do Encontro Cultural de Ouro Branco - Alagoas`.
- **Capas oficiais:** `breaking-1vs1` utiliza `2020/26.jpg` (*Registro 26 — 4ª Edição (2020)*, `1080x716`); `breaking-2vs2` utiliza `2020/24.jpg` (*Registro 24 — 4ª Edição (2020)*, `1080x716`).

---

## Exemplos (`E*`)
- **E1:** Ao abrir `/modalidades`, o visitante vê o título em 3 linhas, toca em `Breaking 1vs1` ou `Breaking 2vs2` e encontra apenas introdução, Regras, Jurados (`Em breve...`) e Campeões com o histórico real.

---

## Invariantes (`I*`)
- **I1:** Zero ocorrência de `Critérios de Avaliação`, `Código da Roda` ou `\bECOB\b` no HTML renderizado.
- **I2:** Zero `<video>`, zero `<iframe>`, zero `bg-lambe`, zero `style=` inline e zero `#hex` hardcoded.

---

## Plano TDD & Critérios de Aceite
1. Atualizar `guests-faq.spec.ts` e `modalidades.spec.ts` antes da implementação (Red).
2. Atualizar `media-catalog.ts`, `breaking-1vs1.json`, `breaking-2vs2.json` e `modalidades.astro` (Green).
3. Executar `cd frontend; npm run test` (100% verde) e `npm run build` (0 erros).

---

## Fora do escopo
- Adicionar novas modalidades ou criar dados fictícios de jurados antes da confirmação oficial.
