# SPEC: Camada de Dados Reais, Content Collections & Pipeline de Mídia (67 Arquivos) v0.1

| Campo | Valor |
| --- | --- |
| **ID / Arquivo** | `04-camada-dados-reais-e-pipeline-midia.md` |
| **Status** | `Pronta para TDD` |
| **Onda / Prioridade** | `Onda 2 (Core & Conteúdo — Alta)` |
| **Dependências** | `SPEC 01` |
| **Branch sugerida** | `feature/spec-04-dados-reais-midia` |
| **Arquivos-alvo** | Remoção de `frontend/src/data/mock.ts`; criação de `frontend/src/content.config.ts`, `frontend/src/content/editions/*.json`, `frontend/src/content/gallery/*.json`, `frontend/src/content/modalities/*.json`, `frontend/src/data/event-status.ts`, `frontend/src/data/schedule.ts`, `frontend/src/data/guests.ts`, `frontend/src/data/faq.ts`, `frontend/src/lib/media-catalog.ts`, `frontend/src/assets/media/{2017,2018,2019,2020}/*`, `frontend/public/media/{2018,2019}/*.mp4`, `frontend/src/data/__tests__/*.spec.ts` |

## Objetivo: Erradicar 100% dos dados fictícios (`mock.ts`), modelar dados reais do ECOB com Astro Content Layer + Zod e otimizar o pipeline completo dos 67 arquivos históricos (2017–2020) para performance mobile 4G.

## Entidades
- Edition { year: 2017 | 2018 | 2019 | 2020!, ordinal: string!, title: string!, subtitle: string!, description: string! (sem clichê folclórico falso), coverImage: ImageMetadata!, highlights: string[]!, photoCount: number!, videoCount: number! }
- GalleryItem { id: string!, year: 2017 | 2018 | 2019 | 2020!, type: 'image' | 'video'!, title: string!, alt: string! (descritivo e acessível), image?: ImageMetadata (obrigatório se type==='image'), videoSrc?: string (caminho `/media/<ano>/*.mp4`, obrigatório se type==='video'), posterImage?: ImageMetadata (obrigatório se type==='video'), source: 'local' | 'instagram'!, shortcode?: string, instagramUrl?: URL, date?: string, caption?: string, credits?: string, tags: ('breaking' | '1vs1' | '2vs2' | 'kids' | 'cypher' | 'free-step' | 'bastidores' | 'comunidade' | 'identidade')[]!, featured?: boolean }
- Modality { slug: string!, name: string!, format: string! (ex: '1vs1', '2vs2', 'Kids', 'Open Style', 'Roda Aberta'), tagline: string!, description: string!, rules: string[]!, judgingCriteria: string[]!, coverImage: ImageMetadata! }
- EventStatus { state: 'acervo_preparacao' | 'edicao_anunciada'!, badgeLabel: string!, headline: string!, subheadline: string!, nextEditionNumber?: number, confirmedDateIso?: string, locationName: string!, cityState: 'Ouro Branco - AL'!, ctaPrimary: { label: string!, href: string! }, registrationUrl?: URL }
- ScheduleSlot { id: string!, dayLabel: string!, startTime: string!, endTime?: string, title: string!, category: 'abertura' | 'batalha' | 'cypher' | 'oficina' | 'encerramento'!, description: string!, confirmed: boolean! }
- Guest { id: string!, name: string!, role: 'jurado' | 'dj' | 'mc' | 'convidado' | 'destaque-acervo'!, crew?: string, originCity: string!, editionYears: number[]!, instagramHandle?: string, bio: string! }
- FaqItem { id: string!, question: string!, answer: string!, category: 'evento' | 'batalhas' | 'acesso' | 'acervo'! }

## Pré-condições
PC1: `SPEC 01` concluída (build Astro 7/Vite 8 operacional).
PC2: O inventário auditado em `frontend/public/media/` contém exatamente **67 arquivos (74,69 MB)**:
  - **43 fotos de galeria** (16 em 2017, 3 em 2018, 3 em 2019, 21 em 2020).
  - **10 thumbnails existentes (`*_thumb.jpg`)** (2 em 2018, 8 em 2019) ainda não vinculadas aos seus MP4.
  - **14 vídeos `.mp4`** (2 em 2018, 12 em 2019; maior arquivo `5,88 MB` — todos `< 25 MiB`), sendo que 4 vídeos de carrossel (`ig_ByjcNzWh9oK_01.mp4`, `ig_ByjcNzWh9oK_02.mp4`, `ig_ByjXDA2hwo0_01.mp4`, `ig_ByjXDA2hwo0_02.mp4`) ainda não possuem arquivo de poster.

## Regras
R1: Se `frontend/src/data/mock.ts` existir -> DEVE ser removido permanentemente do projeto (e qualquer import remanescente em páginas legadas atualizado para não quebrar o build antes das Specs `05`–`07`).
R2: Se uma foto de galeria ou thumbnail `_thumb.jpg` estiver em `frontend/public/media/` -> DEVE ser movida para `frontend/src/assets/media/{2017,2018,2019,2020}/` para que o Astro gere variantes AVIF/WebP otimizadas em tempo de build via `astro:assets` (`image()` helper do Zod).
R3: Se um dos 14 vídeos MP4 não possuir arquivo de poster (`ig_ByjcNzWh9oK_01`, `_02`, `ig_ByjXDA2hwo0_01`, `_02`) -> gerar seu poster otimizado em `frontend/src/assets/media/2019/` (via `ffmpeg` se disponível no ambiente, ou script reproduzível em Node/Sharp derivando capas individuais a partir do acervo fotográfico real de 2019) para que **100% dos 14 vídeos tenham `posterImage` obrigatório** no schema Zod.
R4: Se um vídeo MP4 permanecer em `frontend/public/media/{2018,2019}/` -> DEVE ter tamanho estritamente `< 25 MiB` (requisito Cloudflare Workers Static Assets) e idealmente possuir o átomo `moov` no início (`-movflags +faststart`) para início rápido em redes 4G.
R5: Se `frontend/src/content.config.ts` definir as coleções (`editions`, `gallery`, `modalities`) -> DEVE usar Astro Content Layer API (`defineCollection`, `glob`/`file` loader) + `astro/zod` com validação estrita:
  - Item `type: 'image'` exige `image` válido e `alt.length >= 10`.
  - Item `type: 'video'` exige `videoSrc` apontando para arquivo existente em `frontend/public/media/` **E** `posterImage` válido.
  - Nenhum campo de texto ou URL pode apontar para `unsplash.com` ou mencionar atrações fictícias ("João das Neves", "Forró Pé de Serra", "15ª Edição").
R6: Se descrições das edições 2017–2020 forem gravadas em `editions` -> DEVEM refletir a identidade verdadeira do ECOB documentada nas legendas reais (cultura Hip Hop, Breaking 1vs1/2vs2, Batalhas Kids, Free Step, Cyphers, encontro do Sertão Alagoano e Nordeste em Ouro Branco-AL).
R7: Se `event-status.ts` definir o estado atual do evento -> DEVE iniciar no estado honesto confirmado pelo organizador **`acervo_preparacao`** (*"Acervo Vivo 2017–2020 • Próxima Edição em Preparação"*), com local real `Ouro Branco - AL` (sem praça/endereço específico, Instagram oficial ou WhatsApp inventados até confirmação) e tipagem discriminada que permita alternar para `edicao_anunciada` alterando apenas dados (zero refatoração de UI).
R8: Se `guests.ts` listar artistas/nomes históricos na aba de arquivo/destaques -> DEVE utilizar exclusivamente nomes/handles reais verificados nas legendas do acervo (ex: `@mestrevh`, `@joaoelmir`, `@bboybeat_eletro_break_crew`, `@bboyjuniorgs_official`, `@clifmoura`, `@luis_break_foster`, `@ailon_silva`, `@bboy_ciel`, `@bboyjefferson12`, `#BboyDenTricks`, `#BboyJoedson`, `JRproductions`, `Jhonw Oficial`) claramente rotulados como `destaque-acervo` (nunca afirmando falsamente que estão confirmados em uma data futura).
R9: Se `frontend/src/data/edicoes.ts` ainda for importado por algum teste/arquivo legado -> manter compatibilidade ou migrar o teste `edicoes.test.ts` para validar a nova camada unificada (`media-catalog.ts` / Content Collections) sem perder nenhuma verificação de integridade de disco.

## Exemplo (User stories)
E1: Dado o inventário completo de 67 arquivos reais (43 fotos + 14 MP4 + 10 thumbs existentes + 4 novos posters) Quando o teste de integridade executa Então 100% dos 57 itens de galeria (43 fotos + 14 vídeos) apontam para arquivos existentes em disco, todos os 14 vídeos possuem `posterImage` e não sobram arquivos órfãos sem referência.
E2: Dado o repositório após a `SPEC 04` Quando faço busca global por `mock.ts`, `unsplash.com` ou `Forró Pé de Serra` em `frontend/src/` Então o resultado é zero ocorrências.
E3: Dado o organizador atualizando `event-status.ts` para `state: 'edicao_anunciada'` com `confirmedDateIso` e `registrationUrl` Quando o TypeScript compila e o teste de contrato roda Então o schema valida os campos obrigatórios e falha em tempo de compilação se a data ou link obrigatório estiver ausente.

## Invariantes (o que nunca pode quebrar)
I1: Contagem exata preservada: **4 edições** (`2017`, `2018`, `2019`, `2020`), **43 fotos** e **14 vídeos** (57 itens de galeria ativos; 100% dos arquivos originais contabilizados sem perda de acervo).
I2: ZERO arquivos em `frontend/public/media/` maiores que `25 MiB` (limite rígido Cloudflare Workers Static Assets).
I3: ZERO imagens raster de galeria permanecendo sem otimização em `frontend/public/media/` (apenas `.mp4` ficam em `public/media/`; imagens e posters vivem em `src/assets/media/`).
I4: ZERO dados fictícios ou URLs de terceiros (`unsplash.com`) em `frontend/src/`.
I5: Todo item de galeria DEVE ter `alt` descritivo e não vazio (`alt.trim().length >= 10`), jamais genérico como `"foto"` ou nome cru de arquivo `IMG_2017...`.

## Plano TDD & Critérios de Aceite
- [ ] **T1 (Ref: R1, E2, I4):** Teste em `frontend/src/data/__tests__/no-mock-data.spec.ts` confirmando que `frontend/src/data/mock.ts` não existe e varrendo `frontend/src/` para proibir `unsplash.com`, `Forró Pé de Serra` e `15ª Edição`.
- [ ] **T2 (Ref: R2, R3, R4, E1, I1, I2, I3):** Teste em `frontend/src/data/__tests__/media-integrity.spec.ts` verificando no filesystem: exatamente 4 edições, 43 fotos em `src/assets/media/`, 14 posters em `src/assets/media/`, 14 MP4s em `public/media/` todos `< 25 * 1024 * 1024` bytes, zero JPGs residuais em `public/media/` e zero arquivos órfãos.
- [ ] **T3 (Ref: R5, R6, I5):** Teste em `frontend/src/data/__tests__/schemas.spec.ts` validando todos os registros contra os schemas Zod (incluindo rejeição de vídeo sem `posterImage`, foto com `alt` curto e edição com ano inválido).
- [ ] **T4 (Ref: R7, E3):** Teste em `frontend/src/data/__tests__/event-status.spec.ts` validando o estado padrão `acervo_preparacao` e a validação do estado alternativo `edicao_anunciada`.
- [ ] **T5 (Ref: R8):** Teste em `frontend/src/data/__tests__/guests-faq.spec.ts` validando modalidades (`Breaking 1vs1`, `Breaking 2vs2`, `Batalha Kids`, `Free Step`, `Cyphers`), artistas históricos rotulados corretamente como `destaque-acervo` e FAQs essenciais.
- [ ] **Gate de Build:** `cd frontend && npm run test` (100% verde) e `cd frontend && npm run build` (0 erros, todas as fotos e posters processados por `astro:assets`).

## Fora do escopo
- Construir a interface visual completa das páginas `/acervo`, `/batalhas`, `/programacao` ou da nova Home (Specs `05`, `06` e `07`).
- Migrar vídeos para Cloudflare R2 ou serviço de streaming externo (os 14 MP4 atuais têm no máximo `5,88 MB`; R2 só entra em spec futura se surgirem vídeos > 25 MiB).
- Inventar nomes de patrocinadores, datas futuras não confirmadas ou valores de premiação não informados pelo organizador.
