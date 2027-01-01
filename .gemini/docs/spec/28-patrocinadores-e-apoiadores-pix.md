# SPEC 28 — Patrocinadores (Logo + Nome) e Apoiadores via Pix (Fita Amarela)

- **Status:** Concluída
- **Camada:** Dados (`src/data/sponsors.ts`), Util (`src/lib/pix.ts`), Seção Home (`src/sections/SponsorsMarqueeSection.astro`)
- **Dependências:** SPEC 21, SPEC 22

## Objetivo
Separar claramente **Patrocinadores** (empresas/parceiros com logo e nome no carrossel) de **Apoiadores via Pix** (comunidade exibida em uma fita amarela contínua com seus `@` do Instagram), oferecendo apoio direto via Pix sem taxas (`viih.torugo@gmail.com`) com cópia em 1 toque no celular.

## Entidades
- `SponsorMarqueeItem` (`src/data/sponsors.ts`): patrocinador com `id`, `name`, `slotLabel`, `logo?`, `logoAlt?`, `href?`.
- `SupporterItem` (`src/data/sponsors.ts`): apoiador via Pix com `id`, `handle` (ex.: `@usuario`), `href?`.
- `PIX_CONFIG` (`src/data/sponsors.ts`): configuração oficial do Pix (`key: 'viih.torugo@gmail.com'`, `merchantName`, `merchantCity`, `description`).
- `buildPixPayload()` (`src/lib/pix.ts`): gerador puro em TypeScript de payload **Pix Copia e Cola** (padrão EMV BR Code do Banco Central com CRC16-CCITT `0x1021`), suportando valor livre ou valor sugerido.

## Pré-condições
- Home (`/`) já renderiza `SponsorsMarqueeSection` em `data-home-section="supporters-marquee"` (`section#apoiadores`).
- Site permanece 100% estático (SSG, sem backend/gateway, 0% de taxa).

## Regras
- **R1 (Patrocinadores):** Exibir título centralizado **"Patrocinadores"** e o carrossel contínuo (`[data-sponsors-marquee]`) com **logo + nome** de cada patrocinador (com fallback visual limpo enquanto não há logo cadastrada).
- **R2 (Fita Amarela de Apoiadores):** Exibir uma faixa contínua em destaque amarelo/dourado (`bg-ouro text-tinta`, `[data-supporters-ribbon]`) rolando os `@` do Instagram dos apoiadores via Pix. Enquanto não houver apoiadores reais cadastrados, exibir convite honesto (`SEU @ AQUI VIA PIX • APOIE A 5ª EDIÇÃO • @ENCONTRO_CULTURAL_OB`) sem inventar nomes fictícios.
- **R3 (Apoiar via Pix — 0% de taxa):** Disponibilizar área interativa mobile-first com:
  - Chave Pix oficial visível: `viih.torugo@gmail.com`.
  - Botão **"Copiar chave Pix"** (`min-h-12`) com feedback acessível (`aria-live="polite"`).
  - Seletor de valor opcional (`Livre`, `R$ 10`, `R$ 20`, `R$ 50`) e botão **"Copiar Pix Copia e Cola"** (`min-h-12`) que copia o BR Code válido gerado por `buildPixPayload()`.
  - Link secundário para `@encontro_cultural_ob` orientando o envio do comprovante + `@` para entrar na fita amarela.
- **R4 (Payload Pix EMV válido):** `buildPixPayload()` deve produzir string iniciando com `000201`, contendo `BR.GOV.BCB.PIX`, a chave `viih.torugo@gmail.com`, moeda `5303986`, país `5802BR`, campo `54` apenas quando `amount > 0`, e checksum `6304` + 4 dígitos hex maiúsculos (CRC16-CCITT).

## Exemplos
- **E1:** Visitante no celular toca em **"Apoiar via Pix"**, vê a chave `viih.torugo@gmail.com`, toca em **"Copiar chave Pix"** ou escolhe **R$ 20** e toca em **"Copiar Pix Copia e Cola"**, recebendo confirmação imediata.
- **E2:** Novo apoiador envia comprovante no `@encontro_cultural_ob`; a organização adiciona `{ id, handle, href }` em `SUPPORTERS_PIX` e o `@` passa a rodar na fita amarela.

## Invariantes
- **I1:** Zero texto visível `ECOB`, zero `bg-lambe`, zero `style=` inline, zero cores `#hex` hardcoded.
- **I2:** Zero dados fictícios (nenhum patrocinador ou apoiador inventado).
- **I3:** Alvos táteis `>= 48px` (`min-h-12`) em todos os botões e links interativos; zero `<video>` e zero `<iframe>`.
- **I4:** Compatível com `output: 'static'` (Cloudflare Workers Static Assets) e `npm run test` + `npm run build` verdes.

## Plano TDD & Critérios de Aceite
- **T1 (`src/lib/__tests__/pix.spec.ts`):** Valida `buildPixPayload()` com valor livre e com valor fixo (estrutura EMV, chave `viih.torugo@gmail.com`, CRC16-CCITT).
- **T2 (`src/sections/__tests__/SponsorsMarqueeSection.spec.ts`):** Valida seção de Patrocinadores, fita amarela de Apoiadores (`[data-supporters-ribbon]`), chave `viih.torugo@gmail.com`, botões de cópia (`min-h-12`), link para `@encontro_cultural_ob` e invariantes visuais.
- **T3 (`src/pages/__tests__/index.spec.ts`):** Valida integração na Home mantendo a ordem das 3 seções e zero regressões.

## Fora do escopo
- Integração com gateways pagos (Mercado Pago, Efí, Asaas) ou webhooks/banco de dados.
- Emissão automática de recibos fiscais.
