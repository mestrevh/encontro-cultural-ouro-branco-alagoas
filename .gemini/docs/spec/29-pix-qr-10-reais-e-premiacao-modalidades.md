# SPEC: Simplificação do Pix para R$ 10,00 com QR Code na Home e Premiação em /modalidades v1.0

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `29-pix-qr-10-reais-e-premiacao-modalidades.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 8 (Refinamento Editorial & UX Direta)` |
| **Dependências** | `SPEC 27`, `SPEC 28` |
| **Branch sugerida** | `feature/spec-29-pix-qr-10-reais-e-premiacao` |
| **Arquivos-alvo** | `frontend/package.json`, `frontend/package-lock.json`, `frontend/src/data/sponsors.ts`, `frontend/src/lib/pix.ts`, `frontend/src/lib/__tests__/pix.spec.ts`, `frontend/src/sections/SponsorsMarqueeSection.astro`, `frontend/src/sections/__tests__/SponsorsMarqueeSection.spec.ts`, `frontend/src/pages/__tests__/index.spec.ts`, `frontend/src/lib/media-catalog.ts`, `frontend/src/content/modalities/{breaking-1vs1,breaking-2vs2}.json`, `frontend/src/pages/modalidades.astro`, `frontend/src/pages/__tests__/modalidades.spec.ts`, `frontend/src/data/__tests__/{guests-faq,schemas}.spec.ts` |

## Objetivo: Simplificar a área de Apoiadores via Pix na Home para um fluxo direto de R$ 10,00 (QR Code EMV + botão Pix Copia e Cola + aviso para envio do comprovante no Instagram oficial) e adicionar a seção Premiação (`Em breve...`, no mesmo molde de Jurados) às modalidades em `/modalidades`.

## Entidades
- `PIX_CONFIG` (`src/data/sponsors.ts`): `{ key: 'viih.torugo@gmail.com', merchantName: 'ENCONTRO CULTURAL OB', merchantCity: 'OURO BRANCO', description: 'Apoio 5a Edicao', fixedAmount: 10 }`.
- `PixQrVector` (`src/lib/pix.ts`): `{ viewBox: string, size: number, path: string, modules: boolean[][] }` gerado a partir do payload EMV de R$ 10,00 (`uqr`).
- `Modality` (`src/lib/media-catalog.ts`): adiciona `prizes: string[]` com default `[]` em `createModalitySchema`.

## Pré-condições
PC1: `SPEC 27` e `SPEC 28` mescladas em `develop`.
PC2: Site permanece 100% estático (`output: 'static'` na Cloudflare Workers Static Assets, zero backend/gateway pago).

## Regras
R1 (Área de Apoio via Pix simplificada em R$ 10,00):
  - Em `SponsorsMarqueeSection.astro` (`[data-pix-support]`), remover a exibição textual da chave Pix (`Chave Pix (E-mail)`), remover os botões seletores de valor (`Livre`, `R$ 10`, `R$ 20`, `R$ 50`) e remover o botão `Copiar chave Pix`.
  - Gerar em build estático (SSG) o payload Pix EMV BR Code fixo de **R$ 10,00** (`amount: 10`, campo `540510.00`, chave `viih.torugo@gmail.com`) via `buildPixPayload()`.
  - Renderizar um **QR Code SVG** vetorial válido (ISO/IEC 18004 via `uqr`, nível ECC `M`, *quiet zone* de 4 módulos) codificando esse exato payload de R$ 10,00, com `role="img"`, `aria-label` descritivo e alto contraste (`bg-algodao` + `text-tinta`, sem `#hex` ou `style=` inline).
  - Exibir indicação explícita de apoio em **R$ 10,00** e um único botão de ação principal (`min-h-12`, `[data-copy-pix-code]`) para copiar o **Pix Copia e Cola de R$ 10,00**, atualizando `[data-pix-feedback]` (`role="status" aria-live="polite"`). Em caso de erro na API de clipboard, exibir o código manualmente no feedback.
  - Exibir aviso claro orientando enviar o comprovante para o Instagram oficial do Encontro Cultural (`@encontro_cultural_ob`, `https://www.instagram.com/encontro_cultural_ob/`, `target="_blank" rel="noopener noreferrer"` + `(abre em nova aba)`).
  - Preservar integralmente o carrossel de Patrocinadores (`[data-sponsors-marquee]`) e a Fita Amarela de apoiadores (`[data-supporters-ribbon]`).

R2 (Seção Premiação em `/modalidades`):
  - Adicionar `prizes: z.array(cleanTextSchema(2)).default([])` em `createModalitySchema` (`src/lib/media-catalog.ts`).
  - Definir `"prizes": []` em `breaking-1vs1.json` e `breaking-2vs2.json`.
  - Em `src/pages/modalidades.astro`, adicionar a subseção `<h4>Premiação</h4>` em cada modalidade seguindo o mesmo padrão de `Jurados`: exibir `Em breve...` (`font-mono text-sm font-semibold text-poeira`) quando `prizes` estiver vazio, ou listar os itens quando preenchido. Posicionar entre `Jurados` e `Campeões` (`Regras`, `Jurados`, `Premiação`, `Campeões`).

## Exemplo (User stories)
E1: Dado um visitante na página inicial `/` Quando rola até `Apoiadores via Pix` Então vê a fita amarela seguida diretamente pelo QR Code Pix de R$ 10,00, o botão de copiar o Pix Copia e Cola de R$ 10,00 e o aviso para enviar o comprovante ao Instagram `@encontro_cultural_ob`, sem lista de chave ou múltiplos seletores de valor.
E2: Dado um visitante em `/modalidades` Quando lê `Breaking 1vs1` ou `Breaking 2vs2` Então encontra `Regras`, `Jurados` (`Em breve...`), `Premiação` (`Em breve...`) e `Campeões`.

## Invariantes (o que nunca pode quebrar)
I1: Zero texto visível `ECOB`, zero `bg-lambe`, zero `style=` inline, zero cores `#hex` hardcoded em `.astro` e no HTML renderizado.
I2: Zero dados fictícios (nenhum patrocinador, apoiador, jurado ou premiação inventada).
I3: Alvos táteis `>= 48px` (`min-h-12`) em todos os botões e links interativos; zero `<video>` e zero `<iframe>`.
I4: Payload Pix EMV válido com campo `540510.00`, chave `viih.torugo@gmail.com` e checksum CRC16-CCITT válido; matriz QR Code válida com padrões localizadores nos 3 cantos.
I5: `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1, I4):** `frontend/src/lib/__tests__/pix.spec.ts` valida payload Pix de R$ 10,00 (`5303986540510.00`) e geração da matriz/SVG QR (`buildPixQrSvg()` com *quiet zone*, caminho SVG válido e finder patterns 7x7).
- [x] **T2 (Ref: R1, E1, I1–I3):** `frontend/src/sections/__tests__/SponsorsMarqueeSection.spec.ts` e `frontend/src/pages/__tests__/index.spec.ts` validam QR Code de R$ 10,00, botão único Pix Copia e Cola R$ 10,00 (`min-h-12`), ausência dos controles antigos de chave/múltiplos valores, aviso de comprovante para o Instagram oficial, comportamento de cópia para clipboard e independência do teste de fita vazia (`supporters: []`) ao cadastrar `@` reais em `SUPPORTERS_PIX`.
- [x] **T3 (Ref: R2, E2, I1, I2):** `frontend/src/data/__tests__/guests-faq.spec.ts`, `frontend/src/data/__tests__/schemas.spec.ts` e `frontend/src/pages/__tests__/modalidades.spec.ts` validam `prizes` no schema/JSONs e a renderização de `Premiação` (`Em breve...`) no mesmo padrão de `Jurados`.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Adicionar valores diferentes de R$ 10,00 na interface da Home.
- Inventar valores ou itens de premiação antes de confirmação oficial da organização.
- Alterar `/programacao`, `/historia` ou `/sobre`.
