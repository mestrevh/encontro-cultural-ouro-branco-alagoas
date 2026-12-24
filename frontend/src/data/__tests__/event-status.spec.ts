import { describe, expect, it } from 'vitest';
import {
  EVENT_STATUS,
  eventStatusSchema,
  validateEventStatus,
  type EventStatus,
} from '@/data/event-status';
import { SCHEDULE_SLOTS, scheduleSlotSchema } from '@/data/schedule';

describe('SPEC 04 — T4: Estado Oficial do Evento & Cronograma Transparente (R7, E3)', () => {
  it('inicia no estado honesto acervo_preparacao em Ouro Branco - AL sem datas futuras ou contatos inventados', () => {
    const parsed = eventStatusSchema.parse(EVENT_STATUS);

    expect(parsed.state).toBe('acervo_preparacao');
    expect(parsed.badgeLabel).toContain('Acervo Vivo 2017–2020');
    expect(parsed.badgeLabel).toContain('Próxima Edição em Preparação');
    expect(parsed.cityState).toBe('Ouro Branco - AL');
    expect(parsed.locationName).toContain('Ouro Branco');
    expect(parsed.ctaPrimary).toEqual({
      label: 'Conhecer a História',
      href: '/historia/2017',
    });

    // Não pode inventar data futura confirmada nem link de inscrição falso
    expect(parsed.confirmedDateIso).toBeUndefined();
    expect(parsed.registrationUrl).toBeUndefined();

    const text = `${parsed.badgeLabel} ${parsed.headline} ${parsed.subheadline} ${parsed.locationName}`;
    expect(text).not.toMatch(/pra[çc]a\s+da\s+matriz/i);
    expect(text).not.toMatch(/whatsapp|wa\.me|instagram\.com/i);
  });

  it('valida alternância para estado edicao_anunciada exigindo nextEditionNumber, confirmedDateIso e registrationUrl', () => {
    const announced: EventStatus = validateEventStatus({
      state: 'edicao_anunciada',
      badgeLabel: '5ª Edição Confirmada • Ouro Branco - AL',
      headline: '5º Encontro Cultural de Ouro Branco',
      subheadline: 'Batalhas de Breaking, Free Step e Cyphers no Sertão Alagoano.',
      nextEditionNumber: 5,
      confirmedDateIso: '2026-08-15',
      locationName: 'Quadra Poliesportiva de Ouro Branco',
      cityState: 'Ouro Branco - AL',
      ctaPrimary: {
        label: 'Fazer Inscrição',
        href: '/programacao',
      },
      registrationUrl: 'https://encontroculturalob.com.br/inscricoes',
    });

    expect(announced.state).toBe('edicao_anunciada');
    if (announced.state === 'edicao_anunciada') {
      expect(announced.nextEditionNumber).toBe(5);
      expect(announced.confirmedDateIso).toBe('2026-08-15');
      expect(announced.registrationUrl).toBe('https://encontroculturalob.com.br/inscricoes');
    }

    // Sem confirmedDateIso ou registrationUrl -> deve falhar validação
    const missingDateAndRegistration = eventStatusSchema.safeParse({
      state: 'edicao_anunciada',
      badgeLabel: '5ª Edição',
      headline: '5º ECOB',
      subheadline: 'Subtítulo',
      nextEditionNumber: 5,
      locationName: 'Ouro Branco - AL',
      cityState: 'Ouro Branco - AL',
      ctaPrimary: { label: 'Ver', href: '/programacao' },
    });
    expect(missingDateAndRegistration.success).toBe(false);
  });

  it('expõe estrutura típica transparente de um dia de ECOB em schedule.ts com confirmed: false', () => {
    expect(SCHEDULE_SLOTS.length).toBeGreaterThanOrEqual(5);

    const categories = new Set<string>();
    for (const slot of SCHEDULE_SLOTS) {
      const parsed = scheduleSlotSchema.parse(slot);
      expect(parsed.confirmed).toBe(false);
      categories.add(parsed.category);
    }

    expect(categories.has('abertura')).toBe(true);
    expect(categories.has('cypher')).toBe(true);
    expect(categories.has('batalha')).toBe(true);
    expect(categories.has('encerramento')).toBe(true);
  });
});
