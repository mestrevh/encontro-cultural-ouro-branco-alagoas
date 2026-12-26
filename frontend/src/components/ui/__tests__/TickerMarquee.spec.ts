import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import TickerMarquee from '../TickerMarquee.astro';

describe('SPEC 02 — T5: TickerMarquee CSS Puro & Acessibilidade', () => {
  const sampleItems = ['BREAKING', 'FREE STEP', 'OURO BRANCO - AL'];

  it('expõe cada item exatamente uma vez na árvore de acessibilidade, marca duplicata com aria-hidden="true" e emite zero <script> (R7, E4)', async () => {
    const { getByRole, container, cleanup } = await renderAstro(TickerMarquee, {
      props: { items: sampleItems },
    });

    try {
      const accessibleList = getByRole('list');
      const listItems = within(accessibleList).getAllByRole('listitem');
      expect(listItems).toHaveLength(sampleItems.length);

      for (const item of sampleItems) {
        expect(within(accessibleList).getAllByText(item)).toHaveLength(1);
      }

      const duplicateTrack = container.querySelector(
        '.ecob-marquee-duplicate[aria-hidden="true"]'
      );
      expect(duplicateTrack).not.toBeNull();
      for (const item of sampleItems) {
        expect(duplicateTrack?.textContent).toContain(item);
      }

      expect(container.querySelectorAll('script').length).toBe(0);
      expect(container.querySelectorAll('[style]').length).toBe(0);
    } finally {
      await cleanup();
    }
  });

  it('suporta superfícies ouro (padrão), terracota e pedra com alto contraste e proteção overflow-x-clip (R5b, I3)', async () => {
    const cases = [
      { surface: undefined, expectedBg: 'bg-ouro', expectedText: 'text-tinta' },
      {
        surface: 'terracota' as const,
        expectedBg: 'bg-terracota',
        expectedText: 'text-tinta',
      },
      {
        surface: 'pedra' as const,
        expectedBg: 'bg-pedra',
        expectedText: 'text-algodao',
      },
    ];

    for (const { surface, expectedBg, expectedText } of cases) {
      const { container, cleanup } = await renderAstro(TickerMarquee, {
        props: surface ? { items: sampleItems, surface } : { items: sampleItems },
      });

      try {
        const root = container.firstElementChild;
        const classes = root?.getAttribute('class') ?? '';
        expect(classes).toContain(expectedBg);
        expect(classes).toContain(expectedText);
        expect(classes).toContain('overflow-x-clip');
      } finally {
        await cleanup();
      }
    }
  });

  it('aplica velocidade normal (padrão) e slow via classes utilitárias CSS puras', async () => {
    const normalRender = await renderAstro(TickerMarquee, {
      props: { items: sampleItems, speed: 'normal' },
    });

    try {
      const track = normalRender.container.querySelector('.ecob-marquee-track');
      expect(track?.getAttribute('class') ?? '').toContain('animate-marquee');
      expect(track?.getAttribute('class') ?? '').not.toContain(
        'animate-marquee-slow'
      );
    } finally {
      await normalRender.cleanup();
    }

    const slowRender = await renderAstro(TickerMarquee, {
      props: { items: sampleItems, speed: 'slow' },
    });

    try {
      const track = slowRender.container.querySelector('.ecob-marquee-track');
      expect(track?.getAttribute('class') ?? '').toContain(
        'animate-marquee-slow'
      );
    } finally {
      await slowRender.cleanup();
    }
  });
});
