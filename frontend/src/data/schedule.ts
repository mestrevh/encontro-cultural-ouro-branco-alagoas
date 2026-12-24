import { z } from 'astro/zod';

export const SCHEDULE_CATEGORIES = [
  'abertura',
  'batalha',
  'cypher',
  'oficina',
  'encerramento',
] as const;

export type ScheduleCategory = (typeof SCHEDULE_CATEGORIES)[number];

export const scheduleSlotSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/),
  dayLabel: z.string().trim().min(4),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .optional(),
  title: z.string().trim().min(5),
  category: z.enum(SCHEDULE_CATEGORIES),
  description: z.string().trim().min(15),
  confirmed: z.boolean(),
});

export type ScheduleSlot = z.infer<typeof scheduleSlotSchema>;

export const SCHEDULE_REFERENCE_NOTE =
  'Grade de Referência — Estrutura típica de um dia de ECOB. Datas, horários e local oficial da próxima edição serão anunciados em breve.';

export const SCHEDULE_SLOTS: readonly ScheduleSlot[] = [
  {
    id: 'chegada-credenciamento',
    dayLabel: 'Grade de Referência — Dia de Encontro',
    startTime: '14:00',
    endTime: '15:00',
    title: 'Chegada das Crews & Credenciamento Gratuito',
    category: 'abertura',
    description:
      'Recepção dos participantes de Ouro Branco - AL e cidades visitantes do Nordeste, confirmação das inscrições nas chaves e passagem de som.',
    confirmed: false,
  },
  {
    id: 'aquecimento-cyphers-abertas',
    dayLabel: 'Grade de Referência — Dia de Encontro',
    startTime: '15:00',
    endTime: '16:00',
    title: 'Aquecimento & Cyphers Abertas',
    category: 'cypher',
    description:
      'Piso liberado ao som dos breakbeats e faixas eletrônicas para aquecimento, troca entre crews e integração com a comunidade local.',
    confirmed: false,
  },
  {
    id: 'roda-de-conversa-hip-hop',
    dayLabel: 'Grade de Referência — Dia de Encontro',
    startTime: '16:00',
    endTime: '16:45',
    title: 'Roda de Conversa & Vivência Cultural',
    category: 'oficina',
    description:
      'Diálogo aberto na quadra sobre a história do Hip Hop no Sertão Alagoano, respeito na roda e acolhimento de novos dançarinos.',
    confirmed: false,
  },
  {
    id: 'batalha-kids',
    dayLabel: 'Grade de Referência — Dia de Encontro',
    startTime: '16:45',
    endTime: '17:30',
    title: 'Batalha Kids — Nova Geração no Chão',
    category: 'batalha',
    description:
      'Chave dedicada a crianças e jovens iniciantes com incentivo coletivo, foco educativo e celebração dos primeiros passos na roda.',
    confirmed: false,
  },
  {
    id: 'eliminatorias-free-step-1vs1',
    dayLabel: 'Grade de Referência — Dia de Encontro',
    startTime: '17:30',
    endTime: '19:15',
    title: 'Eliminatórias & Finais — Free Step e Breaking 1vs1',
    category: 'batalha',
    description:
      'Filtros classificatórios e chaves eliminatórias das categorias Free Step e Breaking 1vs1 com avaliação de fundação, musicalidade e estilo.',
    confirmed: false,
  },
  {
    id: 'batalhas-breaking-2vs2',
    dayLabel: 'Grade de Referência — Dia de Encontro',
    startTime: '19:15',
    endTime: '20:30',
    title: 'Batalhas Breaking 2vs2 — Disputa de Duplas',
    category: 'batalha',
    description:
      'Confrontos de duplas com rotinas sincronizadas, estratégia coletiva e energia máxima da torcida ourobranquense.',
    confirmed: false,
  },
  {
    id: 'premiacao-cypher-encerramento',
    dayLabel: 'Grade de Referência — Dia de Encontro',
    startTime: '20:30',
    endTime: '21:30',
    title: 'Premiação, Cypher Final & Encerramento Comunitário',
    category: 'encerramento',
    description:
      'Entrega dos troféus e reconhecimentos, foto coletiva histórica da edição e cypher final aberta para toda a comunidade.',
    confirmed: false,
  },
].map((slot) => scheduleSlotSchema.parse(slot));
