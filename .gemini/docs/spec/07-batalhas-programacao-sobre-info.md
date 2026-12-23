# SPEC: Modalidades & Batalhas (`/batalhas`), Programação & Info (`/programacao`) e Sobre (`/sobre`) v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `07-batalhas-programacao-sobre-info.md` |
| **Status** | `Pronta para TDD` |
| **Onda / Prioridade** | `Onda 3 (Experiência Completa)` |
| **Dependências** | `SPEC 02`, `SPEC 03`, `SPEC 04` |
| **Branch sugerida** | `feature/spec-07-batalhas-prog-sobre` |
| **Arquivos-alvo** | `frontend/src/pages/batalhas.astro`, `frontend/src/pages/programacao.astro`, `frontend/src/pages/sobre.astro`, `frontend/public/_redirects` (redirect `/artistas` -> `/batalhas` + remoção de `frontend/src/pages/artistas.astro`), `frontend/src/components/ui/FaqAccordion.astro`, `frontend/src/lib/guests-filter.ts`, `frontend/src/pages/__tests__/batalhas.spec.ts`, `frontend/src/pages/__tests__/programacao.spec.ts`, `frontend/src/pages/__tests__/sobre.spec.ts`, `frontend/src/components/ui/__tests__/FaqAccordion.spec.ts` |

## Objetivo: Entregar as páginas temáticas definitivas do ECOB (`/batalhas`, `/programacao` e `/sobre`) com foco nas modalidades reais (Breaking 1vs1, 2vs2, Kids, Free Step, Cyphers), Código da Roda, cronograma de estado honesto, acesso a Ouro Branco-AL e FAQ nativo.

## Entidades
- BattleCodeRule { number: string!, title: string!, description: string! } (Código da Roda — House Rules inspiradas em Summer Dance Forever / cultura Hip Hop)
- AccessInfo { city: 'Ouro Branco'!, state: 'Alagoas'!, region: 'Alto Sertão Alagoano'!, referencePoint: string!, mapsUrl: URL!, entryPolicy: string! }
- GuestsFilterState { role: 'all' | 'jurado' | 'dj' | 'mc' | 'convidado' | 'destaque-acervo'! }

## Pré-condições
PC1: `SPEC 02` (Design System), `SPEC 03` (`BaseLayout`, navegação, `SeoHead`) e `SPEC 04` (coleções `modalities`, `editions`, `event-status.ts`, `schedule.ts`, `guests.ts`, `faq.ts`) concluídas em `develop`.
PC2: As páginas antigas `artistas.astro`, `programacao.astro` e `sobre.astro` foram originalmente criadas com dados inventados de `mock.ts` ("Forró", "Trio Nordestino", "Comprar Ingressos").

## Regras
R1: Se o usuário acessar `/batalhas` -> DEVE exibir:
  - Hero editorial com foco em **Modalidades & Batalhas** (`Breaking 1vs1`, `Breaking 2vs2`, `Batalha Kids`, `Free Step`, `Cyphers`).
  - Seção detalhada por modalidade (`id={modality.slug}`) contendo formato (`1vs1`, `2vs2`, etc.), foto real do acervo (`<Picture />`), descrição autêntica, regras objetivas e critérios de avaliação (musicalidade, fundação/footwork, originalidade, execução/dinâmica).
  - Bloco claro (**Papel Lambe-Lambe**) dedicado ao **Código da Roda (House Rules)**: respeito na cypher, espaço seguro para crianças e iniciantes, valorização do DJ e MC, espírito de comunidade acima do ego.
  - CTA direto para assistir às batalhas registradas no Arquivo Vivo (`/acervo?tipo=video`).
R2: Se um usuário ou link antigo acessar `/artistas` -> a página obsoleta `frontend/src/pages/artistas.astro` DEVE ser removida e `frontend/public/_redirects` DEVE redirecionar `/artistas /batalhas 301` (suportado nativamente por Cloudflare Workers Static Assets / Pages), mantendo SEO e zero 404.
R3: Se o usuário acessar `/programacao` -> DEVE exibir:
  - **Estado Honesto do Cronograma** baseado em `event-status.ts`:
    - Em `state === 'acervo_preparacao'`: explica claramente que a próxima edição está em preparação, apresenta a **estrutura típica de um dia de ECOB** (chegada & credenciamento -> Cyphers livres -> Batalha Kids -> Eliminatórias 1vs1 / 2vs2 / Free Step -> Finais & Encerramento) com selo transparente `"Grade de Referência — Datas oficiais em breve"`.
    - Em `state === 'edicao_anunciada'`: exibe horários confirmados, data oficial e botão real para inscrição/local.
  - **Destaques & Participações (`guests.ts`)** com filtro leve por papel (`Todos`, `Destaques do Acervo`, `B-Boys / B-Girls`, etc.) mostrando claramente a edição em que participaram (ex: `EC 2018`, `EC 2019`, `Ouro Branco-AL`, `Inhapi-AL`, `Aracaju-SE`) sem inventar confirmações futuras.
  - **Seção `#como-chegar`** (bloco `lambe` ou `pedra`): localização real em **Ouro Branco - AL (Alto Sertão Alagoano)**, orientações práticas de chegada pela rodovia estadual (AL-130 / acesso regional de Santana do Ipanema e Maravilha), entrada gratuita/comunitária e link externo seguro para Google Maps (`target="_blank" rel="noopener noreferrer"`).
  - **Seção `#faq`** utilizando `FaqAccordion.astro` com HTML nativo `<details>` e `<summary>` (zero JavaScript obrigatório, totalmente acessível por teclado e leitor de tela).
R4: Se o usuário acessar `/sobre` -> DEVE exibir:
  - História verdadeira do **Encontro Cultural de Ouro Branco - AL** desde a 1ª edição em **2017** (*"2017: Ano chave para o início desta grande história"*), passando por 2018 (consolidação 1vs1 e Batalhas Kids), 2019 (3ª edição Nordeste ECOB com crews de Alagoas e Sergipe) e 2020 (4ª edição).
  - Linha do tempo visual das 4 edições com links clicáveis para `/acervo/2017`, `/acervo/2018`, `/acervo/2019` e `/acervo/2020`.
  - Manifesto do impacto social da cultura Hip Hop, Breaking e Free Step na juventude do Sertão Alagoano.
  - Bloco **Realização, Créditos & Apoio Comunitário** reconhecendo a cena local e os registradores/videomakers do acervo (ex: `JRproductions`, `Jhonw Oficial`, comunidade cultural de Ouro Branco-AL), sem fabricar logos de patrocinadores inexistentes.
R5: Se `FaqAccordion.astro` for renderizado -> CADA pergunta DEVE usar `<details>` + `<summary>` semântico com indicador visual rotativo em CSS puro (`group-open:rotate-45` respeitando `prefers-reduced-motion`).

## Exemplo (User stories)
E1: Dado um B-Boy de outra cidade do Nordeste acessando `/batalhas` Quando lê a seção `Breaking 1vs1` e `Batalha Kids` Então entende claramente formato, critérios de avaliação e Código da Roda, e pode clicar para ver vídeos reais das batalhas de 2018/2019 em `/acervo?tipo=video`.
E2: Dado uma mãe ou jovem de Ouro Branco-AL acessando `/programacao#faq` Quando clica ou pressiona `Enter`/`Space` na pergunta *"O evento é gratuito e aberto para crianças?"* Então o `<details>` expande nativamente exibindo a resposta sem precisar de JavaScript.
E3: Dado alguém com um bookmark antigo para `/artistas` Quando acessa em produção no Cloudflare Então recebe redirecionamento `301` transparente para `/batalhas`.

## Invariantes (o que nunca pode quebrar)
I1: ZERO botões `"Comprar Ingressos"` / `"Garantir Ingresso"` ou promessas de atrações fictícias em `/batalhas`, `/programacao` ou `/sobre`.
I2: O componente `FaqAccordion.astro` DEVE funcionar 100% com JavaScript desabilitado no navegador (HTML `<details>`/`<summary>` nativo).
I3: Todo link externo (Google Maps, Instagram) DEVE incluir `target="_blank" rel="noopener noreferrer"`.
I4: Cada página (`/batalhas`, `/programacao`, `/sobre`) DEVE possuir exatamente um `<h1>`, título SEO único via `BaseLayout` e zero erros de contraste nas superfícies `asfalto`, `pedra` e `lambe`.

## Plano TDD & Critérios de Aceite
- [ ] **T1 (Ref: R1, I1, I4):** Teste em `frontend/src/pages/__tests__/batalhas.spec.ts` com `renderAstro(BatalhasPage)` validando 1 `<h1>`, as 5 modalidades com seus respectivos `id`s, o bloco **Código da Roda** e link para `/acervo?tipo=video`.
- [ ] **T2 (Ref: R2):** Teste de contrato validando que `frontend/src/pages/artistas.astro` foi removida e `frontend/public/_redirects` contém `/artistas /batalhas 301`.
- [ ] **T3 (Ref: R3, R5, E2, I1, I2, I3):** Testes em `frontend/src/components/ui/__tests__/FaqAccordion.spec.ts` e `frontend/src/pages/__tests__/programacao.spec.ts` validando elementos `<details>`/`<summary>`, estado honesto do cronograma, presença da seção `#como-chegar` com link seguro para Google Maps e ausência de botões mortos de ingresso.
- [ ] **T4 (Ref: R4, I4):** Teste em `frontend/src/pages/__tests__/sobre.spec.ts` validando 1 `<h1>`, linha do tempo com links reais para `/acervo/2017`..`/acervo/2020`, menção autêntica a Ouro Branco - AL / Sertão Alagoano e ausência de dados fictícios.
- [ ] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros, rotas `dist/batalhas/index.html`, `dist/programacao/index.html`, `dist/sobre/index.html` e `dist/_redirects` presentes).

## Fora do escopo
- Mapa interativo com Google Maps JS SDK ou Leaflet pesado (um link externo otimizado para Google Maps + direções claras entrega UX superior em 4G com zero custo de API/bundle).
- Sistema de chaveamento ao vivo (bracket real-time) ou login de jurados — entra apenas em fase futura caso o evento solicite app de competição ao vivo.
- Páginas legais fictícias (`/termos`, `/privacidade`).
