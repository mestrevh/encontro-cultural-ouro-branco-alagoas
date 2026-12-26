# SPEC: Substituir Acervo por História com Menu por Ano v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `13-historia-por-ano-substitui-acervo.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 5 (Correção Estrutural de Navegação)` |
| **Dependências** | `SPEC 03`, `SPEC 04`, `SPEC 10`, `SPEC 12` |
| **Branch sugerida** | `feature/spec-09-10-11-carrossel-historia-modalidades` |
| **Arquivos-alvo** | `frontend/src/data/navigation.ts`, `frontend/src/components/layout/Header.astro`, `frontend/src/pages/historia/{[year],proxima-edicao}.astro`, `frontend/public/_redirects`, consumidores de `/acervo` e testes correspondentes |

## Objetivo: Remover `/acervo` e substituir pela seção **História**, com menu no Header abrindo **2017, 2018, 2019, 2020 e Próxima Edição**, cada uma em sua própria página dedicada.

## Entidades
- NavChildItem { label: string!, href: string! }
- NavItem { label: string!, bottomNavLabel?: string, href: string!, activePrefix?: string, icon: NavIcon!, showInHeader: boolean!, showInBottomNav: boolean!, children?: readonly NavChildItem[] }

## Pré-condições
PC1: Specs `01`–`12` concluídas na branch atual com `editions/2017..2020.json` e `EVENT_STATUS` prontos.

## Regras
R1: Header desktop exibe **História** como `<details>`/`<summary>` (`min-h-12`, `aria-current="page"` quando em `/historia/*`) abrindo menu com 5 links: `2017` (`/historia/2017`), `2018` (`/historia/2018`), `2019` (`/historia/2019`), `2020` (`/historia/2020`) e `Próxima Edição` (`/historia/proxima-edicao`). Mobile drawer exibe **História** como título com os 5 sub-links. BottomNav e Footer exibem **História** apontando para `/historia/2017`.
R2: Rotas `/historia/2017`, `/historia/2018`, `/historia/2019`, `/historia/2020` (com narrativa, registros do ano, filtros, Lightbox, share e navegação prev/next) e `/historia/proxima-edicao` (estado honesto via `EVENT_STATUS` / `buildHistoryTimeline`).
R3: Remover `frontend/src/pages/acervo/index.astro` e `frontend/src/pages/acervo/[year].astro`.
R4: Adicionar redirects em `frontend/public/_redirects`: `/acervo /historia/2017 301`, `/acervo/:year /historia/:year 301`, `/historia /historia/2017 302`.
R5: Substituir todas as referências internas `/acervo` em `frontend/src/` por `/historia/...` e rótulos de navegação/CTA `"Acervo"`/`"Arquivo Vivo"` por `"História"`.

## Exemplo (User stories)
E1: Dado um visitante no Header desktop Quando clica em "História" Então abre o menu com `2017`, `2018`, `2019`, `2020` e `Próxima Edição`.
E2: Dado um visitante acessando `/historia/2017`..`/historia/2020` ou `/historia/proxima-edicao` Então lê apenas a história daquele capítulo, podendo avançar/voltar entre os anos.

## Invariantes (o que nunca pode quebrar)
I1: Zero links internos `href="/acervo` em `frontend/src/`.
I2: Build gera `historia/2017.html`..`historia/2020.html` e `historia/proxima-edicao.html`, sem nenhum arquivo `acervo*`.
I3: Zero `<video>` no HTML estático inicial e estética 100% Dark Street.

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1, I1):** Testes de `Header`, `BottomNav` e `Footer` validando `<summary>` "História" com 5 links `/historia/*` e zero `/acervo`.
- [x] **T2 (Ref: R2, R3, I2, I3):** `historia/__tests__/year.spec.ts` e `historia/__tests__/proxima-edicao.spec.ts` validando as 5 páginas dedicadas.
- [x] **T3 (Ref: R4, R5):** `_redirects` e testes de páginas/seções atualizados para `/historia/*`.
- [x] **Gate de Build:** `npm run test` e `npm run build` verdes.

## Fora do escopo
- Alterar o carrossel do Hero ou a rota `/modalidades`.
- Inventar datas ou conteúdo fictício para a próxima edição.
