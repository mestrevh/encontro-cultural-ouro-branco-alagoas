import { z } from 'astro/zod';

export const GUEST_ROLES = [
  'jurado',
  'dj',
  'mc',
  'convidado',
  'destaque-acervo',
] as const;

export type GuestRole = (typeof GUEST_ROLES)[number];

export const guestSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2),
  role: z.enum(GUEST_ROLES),
  crew: z.string().trim().min(2).optional(),
  originCity: z.string().trim().min(3),
  editionYears: z
    .array(z.union([z.literal(2017), z.literal(2018), z.literal(2019), z.literal(2020)]))
    .min(1),
  instagramHandle: z
    .string()
    .trim()
    .regex(/^@[A-Za-z0-9._]+$/)
    .optional(),
  bio: z.string().trim().min(15),
});

export type Guest = z.infer<typeof guestSchema>;

/**
 * Nomes e handles reais extraídos exclusivamente das legendas verificadas do acervo (2017–2020).
 * Todos rotulados honestamente como `destaque-acervo` (sem afirmar confirmações em data futura).
 */
export const GUESTS: readonly Guest[] = [
  {
    id: 'mestrevh-bboy-caranguejo',
    name: 'B-Boy Caranguejo (@mestrevh)',
    role: 'destaque-acervo',
    originCity: 'Ouro Branco - AL',
    editionYears: [2019],
    instagramHandle: '@mestrevh',
    bio: 'Registrado em vídeo recap na 3ª Edição do Encontro Cultural de Ouro Branco - Alagoas (2019), representando a cena de Breaking no Sertão Alagoano.',
  },
  {
    id: 'joaoelmir',
    name: 'João Elmir (@joaoelmir)',
    role: 'destaque-acervo',
    originCity: 'Sertão Alagoano',
    editionYears: [2018],
    instagramHandle: '@joaoelmir',
    bio: 'Vencedor registrado da categoria Breaking 1vs1 na 2ª Edição do Encontro Cultural de Ouro Branco (2018).',
  },
  {
    id: 'bboy-beat-eletro-break-crew',
    name: 'B-Boy Beat',
    role: 'destaque-acervo',
    crew: 'Eletro Break Crew',
    originCity: 'Nordeste',
    editionYears: [2019],
    instagramHandle: '@bboybeat_eletro_break_crew',
    bio: 'Integrante da Eletro Break Crew, destaque em foto e vídeo das batalhas da 3ª Edição do Encontro Cultural de Ouro Branco - Alagoas em 2019.',
  },
  {
    id: 'bboy-junior-gs',
    name: 'B-Boy Junior GS',
    role: 'destaque-acervo',
    originCity: 'Nordeste',
    editionYears: [2019],
    instagramHandle: '@bboyjuniorgs_official',
    bio: 'Destaque em PowerStyle e StyleMove no acervo fotográfico e audiovisual da 3ª Edição do Encontro Cultural de Ouro Branco - Alagoas (2019).',
  },
  {
    id: 'bboy-clif-aracaju',
    name: 'B-Boy Clif',
    role: 'destaque-acervo',
    originCity: 'Aracaju - SE',
    editionYears: [2019],
    instagramHandle: '@clifmoura',
    bio: 'Representante de Aracaju - SE registrado em session de Breaking durante o 3º Encontro Cultural de Ouro Branco (2019).',
  },
  {
    id: 'luis-break-foster',
    name: 'Luis Break Foster',
    role: 'destaque-acervo',
    crew: 'Break Foster',
    originCity: 'Nordeste',
    editionYears: [2019],
    instagramHandle: '@luis_break_foster',
    bio: 'Presença marcante nas batalhas 2vs2 e entradas individuais registradas no acervo da 3ª Edição (2019).',
  },
  {
    id: 'ailon-silva',
    name: 'Ailon Silva',
    role: 'destaque-acervo',
    originCity: 'Nordeste',
    editionYears: [2019],
    instagramHandle: '@ailon_silva',
    bio: 'Participante destacado nos registros das batalhas de Breaking 2vs2 do 3º Encontro Cultural (2019).',
  },
  {
    id: 'bboy-ciel',
    name: 'B-Boy Ciel',
    role: 'destaque-acervo',
    originCity: 'Nordeste',
    editionYears: [2019],
    instagramHandle: '@bboy_ciel',
    bio: 'Registrado em carrossel de vídeos recap durante as rodas e batalhas da 3ª Edição do Encontro Cultural de Ouro Branco - Alagoas em 2019.',
  },
  {
    id: 'bboy-jefferson',
    name: 'B-Boy Jefferson',
    role: 'destaque-acervo',
    originCity: 'Nordeste',
    editionYears: [2019],
    instagramHandle: '@bboyjefferson12',
    bio: 'Protagonista de dois vídeos recap preservados no Arquivo Vivo da 3ª Edição do Encontro Cultural (2019).',
  },
  {
    id: 'bboy-den-tricks',
    name: 'B-Boy Den Tricks',
    role: 'destaque-acervo',
    originCity: 'Alagoas',
    editionYears: [2018],
    bio: 'Destaque nas Batalhas Kids da 2ª Edição (2018), marcando a força da nova geração no chão da quadra.',
  },
  {
    id: 'bboy-joedson-abstract-style',
    name: 'B-Boy Joedson',
    role: 'destaque-acervo',
    crew: 'Abstract Style',
    originCity: 'Inhapi - AL',
    editionYears: [2019],
    bio: 'Representante do grupo Abstract Style de Inhapi - AL, registrado nas rodas da 3ª Edição do Encontro Cultural de Ouro Branco - Alagoas (2019).',
  },
  {
    id: 'jrproductions',
    name: 'JRproductions',
    role: 'destaque-acervo',
    originCity: 'Ouro Branco - AL',
    editionYears: [2019],
    bio: 'Responsável pela criação da identidade visual Nordeste (Encontro Cultural de Ouro Branco - Alagoas) e pela edição de registros em vídeo da 3ª Edição (2019).',
  },
  {
    id: 'jhonw-oficial',
    name: 'Jhonw Oficial',
    role: 'destaque-acervo',
    originCity: 'Ouro Branco - AL',
    editionYears: [2019],
    bio: 'Responsável pela captação audiovisual de registros históricos da cypher de Breaking no 3º Encontro Cultural (2019).',
  },
].map((guest) => guestSchema.parse(guest));
