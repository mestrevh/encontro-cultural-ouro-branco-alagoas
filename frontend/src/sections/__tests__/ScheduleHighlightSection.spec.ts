import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import {
  EVENT_STATUS,
  validateEventStatus,
  type EventStatusEdicaoAnunciada,
} from '@/data/event-status';
import * as scheduleModule from '@/data/schedule';
import type { ScheduleSlot } from '@/data/schedule';
import ScheduleHighlightSection from '../ScheduleHighlightSection.astro';

const scheduleHighlightPath = path.resolve(
  __dirname,
  '../ScheduleHighlightSection.astro'
);

describe('SPEC 08 — ScheduleHighlightSection (100% Dark Street & Programação Enxuta — R6b, R6c, I6, I7)', () => {
  it('renderiza bloco 100% Dark Street em modo acervo_preparacao com frase objetiva "em breve", ZERO grade simulada e CTA discreto para /acervo', async () => {
    const { getByRole, getByText, container, html, cleanup } = await renderAstro(
      ScheduleHighlightSection,
      {
        props: { status: EVENT_STATUS },
      }
    );

    try {
      const section = container.querySelector('section');
      expect(section).not.toBeNull();
      // R6c / I7: 100% Dark Street — ZERO bg-lambe
      expect(section?.className).not.toContain('bg-lambe');
      expect(html).not.toContain('bg-lambe');

      const heading = getByRole('heading', { level: 2 });
      expect(heading.textContent).toMatch(/programa[cç][aã]o/i);

      // R6b / I6: apenas frase direta sobre mais informações em breve, SEM grade de horários simulada
      expect(
        getByText(/em breve.*mais informa[cç][oõ]es.*programa[cç][aã]o|mais informa[cç][oõ]es.*programa[cç][aã]o.*em breve/i)
      ).toBeTruthy();
      expect(container.querySelector('ol')).toBeNull();
      expect(container.textContent).not.toMatch(/Grade de Referência|14:00|15:00/i);

      const archiveLink = getByRole('link', { name: /arquivo vivo|acervo/i });
      expect(archiveLink.getAttribute('href')).toBe('/historia/2017');
      expect(archiveLink.className).toContain('w-full');
      expect(archiveLink.className).toContain('sm:w-auto');

      expect(container.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('alterna automaticamente para programação confirmada em Dark Street quando eventStatus é edicao_anunciada (R4, R6c)', async () => {
    const announcedStatus = validateEventStatus({
      state: 'edicao_anunciada',
      nextEditionNumber: 5,
      confirmedDateIso: '2026-08-15',
      registrationUrl: 'https://inscricoes.encontroculturalob.com.br',
      badgeLabel: '5ª Edição Confirmada • Inscrições Abertas',
      headline: '5º Encontro Cultural de Ouro Branco',
      subheadline:
        'Breaking, Free Step e Cultura Hip Hop de volta à quadra em Ouro Branco - AL.',
      locationName: 'Ouro Branco — Sertão Alagoano',
      cityState: 'Ouro Branco - AL',
      ctaPrimary: {
        label: 'Inscrever Crew na 5ª Edição',
        href: 'https://inscricoes.encontroculturalob.com.br',
      },
    }) as EventStatusEdicaoAnunciada;

    const { getByRole, getByText, container, html, cleanup } = await renderAstro(
      ScheduleHighlightSection,
      {
        props: { status: announcedStatus },
      }
    );

    try {
      expect(html).not.toContain('bg-lambe');
      expect(getByText(/5ª Edição Confirmada/i)).toBeTruthy();
      const timeEl = container.querySelector('time');
      expect(timeEl?.getAttribute('datetime')).toBe('2026-08-15');

      const regLink = getByRole('link', {
        name: announcedStatus.ctaPrimary.label,
      });
      expect(regLink.getAttribute('href')).toBe(announcedStatus.registrationUrl);
      expect(regLink.getAttribute('target')).toBe('_blank');

      const programLink = getByRole('link', { name: /programa[cç][aã]o/i });
      expect(programLink.getAttribute('href')).toBe('/programacao');

      // SPEC 12 R3: slots padrão têm confirmed: false -> exibe aviso honesto sem <ol>
      expect(container.querySelector('ol')).toBeNull();
      expect(container.textContent).toContain(
        'Horários detalhados serão publicados em breve.'
      );
    } finally {
      await cleanup();
    }
  });

  it('SPEC 12 — R3: filtra somente slots confirmed: true em edicao_anunciada e remove prop morta referenceNote e SCHEDULE_REFERENCE_NOTE', async () => {
    const announcedStatus = validateEventStatus({
      state: 'edicao_anunciada',
      nextEditionNumber: 5,
      confirmedDateIso: '2026-08-15',
      registrationUrl: 'https://inscricoes.encontroculturalob.com.br',
      badgeLabel: '5ª Edição Confirmada • Inscrições Abertas',
      headline: '5º Encontro Cultural de Ouro Branco',
      subheadline:
        'Breaking, Free Step e Cultura Hip Hop de volta à quadra em Ouro Branco - AL.',
      locationName: 'Ouro Branco — Sertão Alagoano',
      cityState: 'Ouro Branco - AL',
      ctaPrimary: {
        label: 'Inscrever Crew na 5ª Edição',
        href: 'https://inscricoes.encontroculturalob.com.br',
      },
    }) as EventStatusEdicaoAnunciada;

    const mixedSlots: readonly ScheduleSlot[] = [
      {
        id: 'abertura-oficial',
        dayLabel: 'Dia Oficial',
        startTime: '14:30',
        endTime: '15:30',
        title: 'Abertura Oficial da 5ª Edição',
        category: 'abertura',
        description: 'Recepção oficial das crews e abertura da quadra.',
        confirmed: true,
      },
      {
        id: 'slot-nao-confirmado',
        dayLabel: 'Dia Oficial',
        startTime: '19:00',
        title: 'Bloco Provisório Não Confirmado',
        category: 'batalha',
        description: 'Não deve ser renderizado enquanto confirmed for false.',
        confirmed: false,
      },
    ];

    const { container, cleanup } = await renderAstro(ScheduleHighlightSection, {
      props: { status: announcedStatus, slots: mixedSlots },
    });

    try {
      const items = container.querySelectorAll('ol li');
      expect(items).toHaveLength(1);
      expect(container.textContent).toContain('Abertura Oficial da 5ª Edição');
      expect(container.textContent).not.toContain(
        'Bloco Provisório Não Confirmado'
      );

      // Legados removidos (SPEC 12 R3)
      const source = fs.readFileSync(scheduleHighlightPath, 'utf-8');
      expect(source).not.toContain('referenceNote');
      expect('SCHEDULE_REFERENCE_NOTE' in scheduleModule).toBe(false);
    } finally {
      await cleanup();
    }
  });
});
