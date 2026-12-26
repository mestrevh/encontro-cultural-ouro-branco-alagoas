import { z } from 'astro/zod';

const ctaSchema = z.object({
  label: z.string().trim().min(2),
  href: z
    .string()
    .trim()
    .min(1)
    .refine((href) => href.startsWith('/') || /^https?:\/\//i.test(href), {
      message: 'href do CTA deve ser rota interna (/...) ou URL HTTP(S).',
    }),
});

const baseEventStatusFields = {
  badgeLabel: z.string().trim().min(5),
  headline: z.string().trim().min(5),
  subheadline: z.string().trim().min(10),
  locationName: z.string().trim().min(5),
  cityState: z.literal('Ouro Branco - AL'),
  ctaPrimary: ctaSchema,
};

export const eventStatusAcervoPreparacaoSchema = z.object({
  ...baseEventStatusFields,
  state: z.literal('acervo_preparacao'),
  nextEditionNumber: z.number().int().min(5).optional(),
  confirmedDateIso: z.undefined().optional(),
  registrationUrl: z.undefined().optional(),
});

export const eventStatusEdicaoAnunciadaSchema = z.object({
  ...baseEventStatusFields,
  state: z.literal('edicao_anunciada'),
  nextEditionNumber: z.number().int().min(5),
  confirmedDateIso: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/, {
      message: 'confirmedDateIso deve estar em formato ISO (YYYY-MM-DD).',
    }),
  registrationUrl: z.string().url(),
});

export const eventStatusSchema = z.discriminatedUnion('state', [
  eventStatusAcervoPreparacaoSchema,
  eventStatusEdicaoAnunciadaSchema,
]);

export type EventStatusAcervoPreparacao = z.infer<
  typeof eventStatusAcervoPreparacaoSchema
>;
export type EventStatusEdicaoAnunciada = z.infer<
  typeof eventStatusEdicaoAnunciadaSchema
>;
export type EventStatus = z.infer<typeof eventStatusSchema>;

export function validateEventStatus(input: EventStatus): EventStatus {
  return eventStatusSchema.parse(input);
}

/**
 * Estado oficial do ECOB confirmado pelo organizador (SPEC 04 — R7):
 * - Modo honesto "Acervo Vivo 2017–2020 • Próxima Edição em Preparação".
 * - Sem data futura falsa, sem praça inventada, sem Instagram/WhatsApp inventados.
 * - Para anunciar oficialmente a próxima edição, altere `state` para 'edicao_anunciada'
 *   preenchendo `nextEditionNumber`, `confirmedDateIso` e `registrationUrl`.
 */
export const EVENT_STATUS: EventStatus = validateEventStatus({
  state: 'acervo_preparacao',
  badgeLabel: 'Batalha de Ouro • Próxima Edição em Preparação',
  headline: 'Encontro Cultural de Ouro Branco',
  subheadline:
    'Breaking, Free Step e Cultura Hip Hop no coração do Sertão Alagoano. Em preparação para a Batalha de Ouro — Uma Lenda Nunca Morre, explore a história de 2017 a 2020.',
  locationName: 'Ouro Branco — Sertão Alagoano',
  cityState: 'Ouro Branco - AL',
  ctaPrimary: {
    label: 'Conhecer a História',
    href: '/historia/2017',
  },
});

export const eventStatus = EVENT_STATUS;
