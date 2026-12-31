# SPEC 23 — Paletas de Cores Armazenadas por Edição Histórica

- **Status:** `Concluída`
- **Onda:** Onda 8 — Identidade Visual por Edição
- **Dependências:** `SPEC 02`, `SPEC 14`–`SPEC 17`, `SPEC 22`
- **Branch:** `feature/spec-22-limpeza-header-home-apoiadores-footer`
- **Prompts de Origem:** `.gemini/prompts/71.md`

---

## 1. Objetivo

Armazenar e aplicar uma paleta de cores distinta (em HSL semântico Dark Street) para cada edição histórica documentada (`2017`, `2018`, `2019`, `2020`), inspirada diretamente nos cartazes e registros visuais reais de cada ano, mantendo a paleta da **5ª Edição (Batalha de Ouro)** como tema principal em todo o restante do site.

---

## 2. Entidades & Arquivos Impactados

- `frontend/src/data/edition-palettes.ts` (registro SSOT validado por Zod com todas as 5 paletas)
- `frontend/src/lib/media-catalog.ts` (`themeKey` e `paletteName` no schema de `editions`)
- `frontend/src/content/editions/2017.json`–`2020.json`
- `frontend/src/styles/global.css` (overrides `html[data-edition-theme="2017"]`..`"2020"`)
- `frontend/src/layouts/BaseLayout.astro` (prop `editionTheme`)
- `frontend/src/components/historia/EditionShell.astro` (aplica `editionTheme` da edição)

---

## 3. Pré-condições

- Tokens principais do `@theme` em `frontend/src/styles/global.css` permanecem inalterados como paleta oficial da **5ª Edição**.
- Contraste WCAG AA/AAA preservado em todas as paletas (superfícies escuras `asfalto`/`pedra`/`grafite` e textos claros `algodao`/`poeira`).

---

## 4. Regras Funcionais & Não-Funcionais

- **R1 (Paleta Principal — 5ª Edição):**
  - `5a-edicao` (*Batalha de Ouro — Sertão Encontra a Rua*) é o tema principal (`isPrincipal: true`) aplicado em `/`, `/programacao`, `/modalidades`, `/historia`, `/sobre`, `/404` e fallback sem `data-edition-theme` em `<html>`.
- **R2 (Registro Armazenado das 5 Paletas):**
  - `frontend/src/data/edition-palettes.ts` armazena as 5 paletas validadas por `editionPaletteSchema` (HSL puro, sem `#hex`):
    1. **`5a-edicao` (Principal):** `Batalha de Ouro — Sertão Encontra a Rua` (`capa-proxima-edicao.jpg`)
    2. **`2017`:** `Quadra Turquesa & Selo Carmim` (`2017/principal.jpg` — turquesa da quadra + contorno vermelho do selo original)
    3. **`2018`:** `Cartaz Solar & Silhueta` (`2018/cartaz-2018.jpg` — amarelo solar vibrante, silhuetas escuras e destaque vermelho)
    4. **`2019`:** `Noite Neon & Conexão Nordeste` (`2019/cartaz-2019.jpg` — fundo noturno com plateia em verde/ciano neon e tipografia rubra)
    5. **`2020`:** `Arte & Cultura na Kebrada` (`2020/cartaz-2020.jpg` e `2020/programacao-2020.jpg` — vermelho vibrante, branco pincelado e amarelo dos horários)
- **R3 (Vínculo nos JSONs das Edições):**
  - Cada arquivo `frontend/src/content/editions/<ano>.json` (`2017`–`2020`) armazena `themeKey` e `paletteName` correspondentes ao registro SSOT.
- **R4 (Aplicação Dinâmica via CSS Custom Properties):**
  - `BaseLayout.astro` aceita `editionTheme?: EditionThemeKey` e define `data-edition-theme="<ano>"` em `<html>` apenas quando diferente de `'5a-edicao'`.
  - `EditionShell.astro` passa automaticamente o `themeKey` da edição para `BaseLayout.astro`.
  - `global.css` define blocos `html[data-edition-theme="2017"]`..`"2020"` sobrescrevendo os 10 tokens `--color-*` sem alterar o bloco `@theme`.
- **R5 (Consistência Entre Dados e CSS):**
  - Todos os valores HSL de `global.css` devem corresponder exatamente aos valores armazenados em `EDITION_PALETTES`.

---

## 5. Exemplos (User Stories)

- **E1:** Ao navegar por `/`, `/programacao`, `/modalidades`, `/historia` ou `/sobre`, o site usa a paleta principal da 5ª Edição (`<html>` sem `data-edition-theme`).
- **E2:** Ao abrir `/historia/2017`, `/historia/2018`, `/historia/2019` ou `/historia/2020`, `<html>` recebe `data-edition-theme="2017"`..`"2020"` e todos os acentos, superfícies e contrastes mudam automaticamente para a paleta inspirada no cartaz daquele ano.
- **E3:** Ao inspecionar `frontend/src/data/edition-palettes.ts` e `frontend/src/content/editions/*.json`, cada edição mantém sua paleta armazenada e validada por schema.

---

## 6. Invariantes

- **I1:** Bloco `@theme` de `global.css` 100% preservado.
- **I2:** Zero cores `#hex` em `.astro`, `global.css` ou `edition-palettes.ts`; apenas `hsl(H S% L%)`.
- **I3:** Zero atributo `style=` inline.
- **I4:** Zero `\bECOB\b` no HTML renderizado em `frontend/dist/`.
- **I5:** Todas as 5 paletas possuem `tokens.ouro` distintos entre si.
- **I6:** Todos os testes Vitest verdes e `npm run build` com 0 erros.

---

## 7. Plano TDD & Critérios de Aceite

1. Criar `edition-palettes.spec.ts` e atualizar `2017.spec.ts`–`2020.spec.ts`, `index.spec.ts` e `historia/index.spec.ts` antes da implementação (Red).
2. Implementar `edition-palettes.ts`, schema/JSONs de edições, `global.css`, `BaseLayout.astro` e `EditionShell.astro` (Green).
3. Validar `npm run test`, `npm run build`, presença de `data-edition-theme` no HTML gerado e presença dos seletores no CSS final.

---

## 8. Fora do escopo

- Seletor manual de tema pelo usuário (cada rota histórica aplica automaticamente a paleta da edição).
- Alteração de conteúdo ou fotos das edições.
