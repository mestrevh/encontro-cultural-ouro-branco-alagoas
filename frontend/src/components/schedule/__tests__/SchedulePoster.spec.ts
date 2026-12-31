import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import {
  EVENT_STATUS,
  validateEventStatus,
  type EventStatusEdicaoAnunciada,
} from '@/data/event-status';
import { SCHEDULE_SLOTS, type ScheduleSlot } from '@/data/schedule';
import SchedulePoster from '../SchedulePoster.astro';

const schedulePosterPath = path.resolve(__dirname, '../SchedulePoster.astro');

describe('SPEC 20 — T2: SchedulePoster.astro estilo cartaz 2020 (R3, I1, I3)', () => {
  it('renderiza grade hora a hora (Manhã 08h -> 12h Pausa -> Tarde 17h) com Breaking 1vs1 e 2vs2, aviso honesto de previsão e zero <time> em acervo_preparacao', async () => {
    const { getByRole, container, html, cleanup } = await renderAstro(
      SchedulePoster,
      {
        props: {
          status: EVENT_STATUS,
          slots: SCHEDULE_SLOTS,
          showPageLink: true,
        },
      }
    );

    try {
      const heading = getByRole('heading', { level: 2 });
      expect(heading.textContent).toMatch(/Programa[cç][aã]o/i);

      // Aviso honesto de previsão sem inventar data nem emitir <time>
      expect(container.textContent).toMatch(/Previs[aã]o/i);
      expect(container.textContent).toMatch(/sujeitos a confirma[cç][aã]o/i);
      expect(container.textContent).toMatch(/Data oficial:\s*Em breve/i);
      expect(container.querySelector('time')).toBeNull();

      // Blocos Manhã, Pausa 12h e Tarde
      expect(container.textContent).toMatch(/8h da Manh[ãa]/i);
      expect(container.textContent).toMatch(/12h.*Pausa/i);
      expect(container.textContent).toMatch(/5h da Tarde/i);

      // Apenas Breaking 1vs1 e Breaking 2vs2 como batalhas
      expect(container.textContent).toContain('Breaking 1vs1');
      expect(container.textContent).toContain('Breaking 2vs2');
      expect(container.textContent).not.toMatch(/Free Step|All Style|Batalha Kids/i);

      // Link opcional para /programacao
      const pageLink = getByRole('link', { name: /Ver programa[cç][aã]o/i });
      expect(pageLink.getAttribute('href')).toBe('/programacao');
      expect(pageLink.className).toContain('min-h-12');

      // Dark Street: zero bg-lambe e zero style inline
      expect(html).not.toContain('bg-lambe');
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('em edicao_anunciada, exibe <time> oficial e renderiza somente slots com confirmed: true', async () => {
    const announcedStatus = validateEventStatus({
      state: 'edicao_anunciada',
      nextEditionNumber: 5,
      confirmedDateIso: '2027-01-17',
      registrationUrl: 'https://inscricoes.encontroculturalob.com.br',
      badgeLabel: '5ª Edição Confirmada • Ouro Branco - AL',
      headline: '5ª Edição — Batalha de Ouro',
      subheadline:
        'Breaking 1vs1 e Breaking 2vs2 na Quadra Poliesportiva de Ouro Branco - AL.',
      locationName: 'Quadra Poliesportiva de Ouro Branco - AL',
      cityState: 'Ouro Branco - AL',
      ctaPrimary: {
        label: 'Fazer inscrição gratuita',
        href: 'https://inscricoes.encontroculturalob.com.br',
      },
    }) as EventStatusEdicaoAnunciada;

    const mixedSlots: readonly ScheduleSlot[] = [
      {
        id: 'abertura-confirmada',
        dayLabel: 'Dia Oficial',
        period: 'manha',
        timeLabel: '08h',
        startTime: '08:00',
        title: 'Cypher Oficial Confirmada',
        category: 'cypher',
        description: 'Abertura oficial confirmada na quadra.',
        confirmed: true,
      },
      {
        id: 'slot-rascunho',
        dayLabel: 'Dia Oficial',
        period: 'tarde',
        timeLabel: '16h',
        startTime: '16:00',
        title: 'Bloco Provisório Oculto',
        category: 'batalha',
        description: 'Não deve aparecer enquanto confirmed for false.',
        confirmed: false,
      },
    ];

    const { container, cleanup } = await renderAstro(SchedulePoster, {
      props: { status: announcedStatus, slots: mixedSlots },
    });

    try {
      const timeEl = container.querySelector('time');
      expect(timeEl?.getAttribute('datetime')).toBe('2027-01-17');
      expect(timeEl?.textContent).toMatch(/17 de janeiro de 2027/i);
      expect(container.textContent).toContain('Cypher Oficial Confirmada');
      expect(container.textContent).not.toContain('Bloco Provisório Oculto');
    } finally {
      await cleanup();
    }
  });

  it('garante zero cores hex hardcoded e zero style inline no fonte de SchedulePoster.astro', () => {
    const source = fs.readFileSync(schedulePosterPath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
    expect(source).not.toContain('bg-lambe');
  });
});
