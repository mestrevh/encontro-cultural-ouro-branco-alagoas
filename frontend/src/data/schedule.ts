import { z } from 'astro/zod';

export const SCHEDULE_PERIODS = ['manha', 'pausa', 'tarde'] as const;
export type SchedulePeriod = (typeof SCHEDULE_PERIODS)[number];

export const SCHEDULE_CATEGORIES = [
  'abertura',
  'pausa',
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
  period: z.enum(SCHEDULE_PERIODS),
  timeLabel: z.string().trim().min(2),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .optional(),
  title: z.string().trim().min(5),
  category: z.enum(SCHEDULE_CATEGORIES),
  description: z.string().trim().min(10),
  confirmed: z.boolean(),
});

export type ScheduleSlot = z.infer<typeof scheduleSlotSchema>;

export const SCHEDULE_SLOTS: readonly ScheduleSlot[] = [
  {
    id: 'cypher-abertura',
    dayLabel: 'Previsão de Programação — 5ª Edição',
    period: 'manha',
    timeLabel: '08h',
    startTime: '08:00',
    title: 'Cypher de Abertura',
    category: 'cypher',
    description: 'Chegada das crews, som na quadra e roda aberta.',
    confirmed: false,
  },
  {
    id: 'showcases',
    dayLabel: 'Previsão de Programação — 5ª Edição',
    period: 'manha',
    timeLabel: '09h às 10h',
    startTime: '09:00',
    endTime: '10:00',
    title: 'Showcases',
    category: 'abertura',
    description: 'Apresentações culturais e coletivos convidados na quadra.',
    confirmed: false,
  },
  {
    id: 'workshops',
    dayLabel: 'Previsão de Programação — 5ª Edição',
    period: 'manha',
    timeLabel: '11h às 12h',
    startTime: '11:00',
    endTime: '12:00',
    title: 'Workshops',
    category: 'oficina',
    description: 'Vivência e troca técnica de Breaking aberta ao público.',
    confirmed: false,
  },
  {
    id: 'pausa-almoco',
    dayLabel: 'Previsão de Programação — 5ª Edição',
    period: 'pausa',
    timeLabel: '12h',
    startTime: '12:00',
    endTime: '13:00',
    title: 'Pausa para Almoço',
    category: 'pausa',
    description: 'Intervalo da programação antes das batalhas da tarde.',
    confirmed: false,
  },
  {
    id: 'dj-musica-livre',
    dayLabel: 'Previsão de Programação — 5ª Edição',
    period: 'tarde',
    timeLabel: '13h',
    startTime: '13:00',
    title: 'DJ Música Livre',
    category: 'cypher',
    description: 'Aquecimento da pista com breakbeats para os competidores.',
    confirmed: false,
  },
  {
    id: 'breaking-1vs1',
    dayLabel: 'Previsão de Programação — 5ª Edição',
    period: 'tarde',
    timeLabel: '13h30',
    startTime: '13:30',
    title: 'Breaking 1vs1',
    category: 'batalha',
    description: 'Filtros e batalhas individuais no centro da roda.',
    confirmed: false,
  },
  {
    id: 'breaking-2vs2',
    dayLabel: 'Previsão de Programação — 5ª Edição',
    period: 'tarde',
    timeLabel: '15h às 16h',
    startTime: '15:00',
    endTime: '16:00',
    title: 'Breaking 2vs2',
    category: 'batalha',
    description: 'Disputa de duplas com rotinas sincronizadas e resposta.',
    confirmed: false,
  },
  {
    id: 'cypher-mcs-encerramento',
    dayLabel: 'Previsão de Programação — 5ª Edição',
    period: 'tarde',
    timeLabel: '16h às 17h',
    startTime: '16:00',
    endTime: '17:00',
    title: "Cypher MC's & Encerramento",
    category: 'encerramento',
    description: 'Rimas abertas, premiação e celebração final na quadra.',
    confirmed: false,
  },
].map((slot) => scheduleSlotSchema.parse(slot));
