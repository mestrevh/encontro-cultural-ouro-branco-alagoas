# SPEC: Home com Patrocinadores em Marquee, Remoção de Código da Roda & /sobre Simplificada v1.0

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `21-home-patrocinadores-marquee-e-sobre-simples.md` |
| **Status** | `Concluída` |
| **Onda / Prioridade** | `Onda 8 (Reestruturação Editorial Anti-AI-Slop)` |
| **Dependências** | `SPEC 20` |
| **Branch sugerida** | `feature/spec-20-reestruturacao-editorial-5a-edicao` |
| **Arquivos-alvo** | `frontend/src/data/{event-status.ts,sponsors.ts}`, `frontend/src/sections/{SponsorsMarqueeSection.astro,EventDirectInfoSection.astro}`, `frontend/src/pages/{index.astro,modalidades.astro,sobre.astro}` e testes correspondentes |

## Objetivo: Enxugar ainda mais a página inicial (`/`) mantendo apenas o botão Programação no Hero, substituindo a grade de programação e a seção de modalidades por uma faixa marquee de Patrocinadores pronta para logos, removendo "Código da Roda" de todo o portal e simplificando `/sobre` com a logo e @ do Instagram centralizados.

## Entidades
- SponsorMarqueeItem { id: string!, name: string!, slotLabel: string!, logo?: ImageMetadata, logoAlt?: string, href?: string }

## Pré-condições
PC1: Spec 20 implementada na branch `feature/spec-20-reestruturacao-editorial-5a-edicao`.
PC2: `SchedulePoster.astro` permanece ativo em `/programacao`.

## Regras
R1 (Home `/` em 3 blocos):
  1. `fifth-edition-hero` (`HeroSection.astro`): botão principal `Programação` (`/programacao`) e secundário `História 2017–2020` (`/historia`). Remover `SchedulePoster` da Home.
  2. `sponsors-marquee` (`SponsorsMarqueeSection.astro`): substitui `ModalitiesBentoSection` na Home por uma faixa marquee contínua horizontal (`[data-sponsors-marquee]`, `.ecob-marquee-track`, trilha duplicada `aria-hidden="true"`) exibindo cotas abertas honestas (`Sua logo aqui`) ou logos reais quando cadastradas (`logo?: ImageMetadata`), com CTA para anunciar em `@encontro_cultural_ob`.
  3. `event-info` (`EventDirectInfoSection.astro`): localização + Google Maps e `@encontro_cultural_ob` + História, sem link para Código da Roda.

R2 (Remoção total de Código da Roda):
  - Remover `BATTLE_CODE_RULES`, o link `#codigo-da-roda` e a seção `#codigo-da-roda` de `frontend/src/pages/modalidades.astro`, além da referência em `EventDirectInfoSection.astro`.
  - `/modalidades` exibe apenas **Breaking 1vs1** e **Breaking 2vs2** + ações finais para `/programacao` e `/historia`.

R3 (`/sobre` simplificada e centralizada):
  - Layout centralizado (`max-w-2xl mx-auto text-center`) com a logo oficial (`perfil-instagram.jpg`) centralizada, link com ícone SVG do Instagram e `@encontro_cultural_ob` (`https://www.instagram.com/encontro_cultural_ob/`, `target="_blank" rel="noopener noreferrer"` + `(abre em nova aba)`, `min-h-12`), `<h1>Sobre o ECOB</h1>`, breve texto direto (2 parágrafos sobre Ouro Branco - AL desde 2017) e links para `/` e `/historia`.

R4 (Header Fluido sem Dropdown e sem Ruído Visual):
  - Remover `children` de `História` em `frontend/src/data/navigation.ts`.
  - Em `frontend/src/components/layout/Header.astro`: remover `/ OURO BRANCO/AL` do topo (manter apenas o brasão + `ECOB`), remover completamente o `<details>` dropdown e `setupHeaderDropdowns()`, deixando apenas os 5 links diretos (`5ª Edição` `/`, `Programação` `/programacao`, `Modalidades` `/modalidades`, `História` `/historia`, `Sobre` `/sobre`) no desktop e no drawer mobile.

## Exemplo (User stories)
E1: Dado um visitante na Home `/` Quando navega pela página Então vê o Hero da 5ª Edição com o botão "Programação", a faixa marquee de Patrocinadores para anunciar e as informações diretas com Instagram, sem grade de programação nem modalidades.
E2: Dado um visitante em `/modalidades` Quando lê a página Então vê apenas Breaking 1vs1 e Breaking 2vs2, sem Código da Roda.
E3: Dado um visitante em `/sobre` Quando abre a página Então vê a logo e `@encontro_cultural_ob` centralizados com um resumo objetivo do ECOB.

## Invariantes (o que nunca pode quebrar)
I1: Estética 100% Dark Street (ZERO `bg-lambe`, ZERO `#hex`, ZERO `style=`).
I2: Zero `Código da Roda` ou `codigo-da-roda` nas páginas e seções.
I3: Alvos táteis `min-h-12`, zero `<a><button>`, zero marcas fictícias nos patrocinadores.

## Plano TDD & Critérios de Aceite
- [x] **T1 (Ref: R1):** `SponsorsMarqueeSection.spec.ts`, `HeroSection.spec.ts`, `event-status.spec.ts` e `index.spec.ts` validando os 3 blocos da Home (`fifth-edition-hero`, `sponsors-marquee`, `event-info`), botão `Programação` e marquee de patrocinadores.
- [x] **T2 (Ref: R2, I2):** `modalidades.spec.ts` validando ausência total de `#codigo-da-roda` / `Código da Roda` em `/modalidades` e `EventDirectInfoSection.astro`.
- [x] **T3 (Ref: R3):** `sobre.spec.ts` validando layout centralizado, logo + `@encontro_cultural_ob`, texto conciso e links `/` e `/historia`.
- [x] **T4 (Ref: R4):** `Header.spec.ts` validando marca compacta `ECOB` (sem `OURO BRANCO/AL`), 5 links diretos no desktop e no drawer mobile, e ausência de `<details>` dropdown.
- [x] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros).

## Fora do escopo
- Inventar logos ou marcas de patrocinadores fictícios.
- Alterar `/programacao` ou `/historia`.
