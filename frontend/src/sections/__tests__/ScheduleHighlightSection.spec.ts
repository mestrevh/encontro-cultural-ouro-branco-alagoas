import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import {
  EVENT_STATUS,
  validateEventStatus,
  type EventStatusEdicaoAnunciada,
} from '@/data/event-status';
import ScheduleHighlightSection from '../ScheduleHighlightSection.astro';

describe('SPEC 05 — ScheduleHighlightSection (Papel Lambe-Lambe — R1, R4, E2)', () => {
  it('renderiza bloco claro Papel Lambe-Lambe em modo acervo_preparacao com grade de referência e CTA para /programacao', async () => {
    const { getByRole, getByText, container, cleanup } = await renderAstro(
      ScheduleHighlightSection,
      {
        props: { status: EVENT_STATUS },
      }
    );

    try {
      const section = container.querySelector('section');
      expect(section).not.toBeNull();
      expect(section?.className).toContain('bg-lambe');
      expect(section?.className).toContain('text-tinta');

      const heading = getByRole('heading', { level: 2 });
      expect(heading.textContent).toBeTruthy();

      expect(getByText(/Grade de Referência/i)).toBeTruthy();

      const programLink = getByRole('link', { name: /programa[cç][aã]o/i });
      expect(programLink.getAttribute('href')).toBe('/programacao');
      expect(programLink.className).toContain('w-full');
      expect(programLink.className).toContain('sm:w-auto');

      expect(container.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('alterna automaticamente para programação confirmada quando eventStatus é edicao_anunciada (R4)', async () => {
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

    const { getByRole, getByText, container, cleanup } = await renderAstro(
      ScheduleHighlightSection,
      {
        props: { status: announcedStatus },
      }
    );

    try {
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
    } finally {
      await cleanup();
    }
  });
});
