import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import {
  EVENT_STATUS,
  validateEventStatus,
  type EventStatusEdicaoAnunciada,
} from '@/data/event-status';
import HeroSection from '../HeroSection.astro';

describe('SPEC 20 — T2: HeroSection Direto da 5ª Edição (Sem Carrossel)', () => {
  it('renderiza Hero estático da 5ª Edição — Batalha de Ouro com 1 <h1>, arte oficial eager/high, brasão, <dl> válido, CTAs para /programacao e /historia e ZERO carrossel', async () => {
    const { getAllByRole, getByRole, container, html, cleanup } =
      await renderAstro(HeroSection, {
        props: {
          status: EVENT_STATUS,
        },
      });

    try {
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/5ª Edi[cç][aã]o.*Batalha de Ouro/i);

      expect(container.textContent).toMatch(/Uma Lenda Nunca Morre/i);
      expect(container.textContent).toMatch(/A[ií]lon Silva/i);

      // Arte oficial e brasão
      const artworkImg = container.querySelector<HTMLImageElement>(
        'img[alt*="Uma Lenda Nunca Morre" i]'
      );
      expect(artworkImg).not.toBeNull();
      expect(artworkImg?.getAttribute('loading')).toBe('eager');
      expect(artworkImg?.getAttribute('fetchpriority')).toBe('high');
      expect(artworkImg?.getAttribute('decoding')).toBe('sync');

      const emblemImg = container.querySelector<HTMLImageElement>(
        'img[alt*="Brasão oficial" i]'
      );
      expect(emblemImg).not.toBeNull();

      // <dl> HTML5 válido com 4 dados diretos (Data, Local, Entrada, Modalidades)
      const dlGroups = Array.from(container.querySelectorAll('dl > div'));
      expect(dlGroups).toHaveLength(4);
      for (const group of dlGroups) {
        const tags = Array.from(group.children).map((el) => el.tagName);
        expect(tags.every((t) => t === 'DT' || t === 'DD')).toBe(true);
      }
      expect(container.querySelector('time')).toBeNull();
      expect(container.textContent).toContain('Breaking 1vs1 & 2vs2');
      expect(container.textContent).toContain('Gratuita');

      // CTAs diretos
      const primaryCta = getByRole('link', {
        name: EVENT_STATUS.ctaPrimary.label,
      });
      expect(primaryCta.getAttribute('href')).toBe('/programacao');
      expect(primaryCta.className).toContain('min-h-12');

      const historyCta = getByRole('link', { name: /Hist[oó]ria/i });
      expect(historyCta.getAttribute('href')).toBe('/historia');
      expect(historyCta.className).toContain('min-h-12');

      // Sem carrossel e sem botões mortos
      expect(container.querySelector('[aria-roledescription="carousel"]')).toBeNull();
      expect(container.querySelectorAll('button')).toHaveLength(0);
      expect(container.querySelectorAll('a button')).toHaveLength(0);
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
      expect(html).not.toContain('bg-lambe');
    } finally {
      await cleanup();
    }
  });

  it('reflete automaticamente o estado edicao_anunciada (data <time> e CTA de inscrição)', async () => {
    const announcedStatus = validateEventStatus({
      state: 'edicao_anunciada',
      nextEditionNumber: 5,
      confirmedDateIso: '2026-08-15',
      registrationUrl: 'https://inscricoes.encontroculturalob.com.br',
      badgeLabel: '5ª Edição Confirmada • Inscrições Abertas',
      headline: '5ª Edição — Batalha de Ouro',
      subheadline:
        'Breaking 1vs1 e Breaking 2vs2 na quadra de Ouro Branco - AL.',
      locationName: 'Quadra Poliesportiva de Ouro Branco - AL',
      cityState: 'Ouro Branco - AL',
      ctaPrimary: {
        label: 'Inscrever Crew na 5ª Edição',
        href: 'https://inscricoes.encontroculturalob.com.br',
      },
    }) as EventStatusEdicaoAnunciada;

    const { getByRole, container, cleanup } = await renderAstro(HeroSection, {
      props: { status: announcedStatus },
    });

    try {
      const timeEl = container.querySelector('time');
      expect(timeEl).not.toBeNull();
      expect(timeEl?.getAttribute('datetime')).toBe('2026-08-15');

      const primaryCta = getByRole('link', {
        name: announcedStatus.ctaPrimary.label,
      });
      expect(primaryCta.getAttribute('href')).toBe(
        announcedStatus.registrationUrl
      );
      expect(primaryCta.getAttribute('target')).toBe('_blank');
      expect(primaryCta.getAttribute('rel')).toContain('noopener');
    } finally {
      await cleanup();
    }
  });
});
