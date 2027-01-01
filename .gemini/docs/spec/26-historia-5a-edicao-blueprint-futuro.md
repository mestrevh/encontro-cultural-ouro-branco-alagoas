# SPEC 26 — Blueprint Futuro da Página Histórica da 5ª Edição (Batalha de Ouro)

- **Status:** `Planejada (Pós-Evento — Não Pública)`
- **Onda:** Onda 9 — Futuro Pós-Evento (Após realização da 5ª Edição)
- **Dependências:** `SPEC 25`, realização presencial da 5ª Edição com acervo real
- **Branch:** *(não iniciada — aguarda realização oficial do evento)*

---

## Objetivo
Documentar o molde arquitetural e estrutural reservado para a futura página `/historia/<ano-da-5a-edicao>` quando a **5ª Edição — Batalha de Ouro** for realizada e tiver seu registro oficial (fotos, vídeos, pódios, cartaz e programação) confirmado pelo organizador, garantindo consistência com as edições `2017`–`2020`.

---

## Entidades
- **Estrutura de Seções Padrão (6 blocos em ordem):**
  1. **Introdução (`EditionShell`):** abertura com metadados reais (data, local, título, resumo curto) e mídia principal no hero (vídeo/playlist oficial no YouTube ou capa fotográfica).
  2. **Momentos (`#historia`):** 3 blocos `<StoryChapterCard>` em ritmo cronológico (`Manhã`, `Tarde`, `Encerramento`), com **1 foto real por momento** e zero vídeos embutidos.
  3. **Campeões (`#podio` / `PodiumGrid`):** pódio oficial das modalidades disputadas (1º, 2º e 3º lugares reais).
  4. **Cartaz & Programação (`#cartaz` / `PosterRelicSection`):** arte oficial, programação horária, DJ, bancada de jurados e apoiadores confirmados.
  5. **Fotos (`#fotos` / `ArchiveGrid`):** acervo fotográfico numerado (`01..NN`) sem tags/filtros.
  6. **Vídeos (`#videos` / `ArchiveGrid` + `VideoFacade`):** acervo em vídeo MP4 (`< 25 MiB`) com carregamento sob demanda.

---

## Pré-condições
- Realização oficial da 5ª Edição e envio das fotos, vídeos, pódios e cartaz reais pelo organizador.

---

## Regras (`R*`)

### R1 — Proibição de Publicação Antecipada ou Dados Fictícios
- Enquanto a 5ª Edição estiver em preparação, **não** criar rota `/historia/5a-edicao` nem arquivo JSON em `frontend/src/content/editions/` para a 5ª Edição.

### R2 — Aderência ao Padrão da SPEC 25
- Quando ativada no futuro, a página seguirá exatamente a ordem das 6 seções acima, com `100% Dark Street`, zero `ECOB` visível e carregamento sob demanda para mídia.

---

## Exemplos (`E*`)
- **E1:** No futuro, após a realização da 5ª Edição, um novo ciclo SDD+TDD usará este blueprint para criar a página histórica correspondente em `/historia/<ano>` sem inventar dados.

---

## Invariantes (`I*`)
- **I1:** Nenhuma rota pública ou entrada de catálogo fictícia para a 5ª Edição existe no build atual.

---

## Plano TDD & Critérios de Aceite
- *(Aplicável somente quando a 5ª Edição for realizada e esta Spec passar para execução.)*

---

## Fora do escopo
- Criar qualquer página, rota, redirecionamento ou JSON público para a 5ª Edição dentro de `frontend/src/` antes da realização oficial do evento.
