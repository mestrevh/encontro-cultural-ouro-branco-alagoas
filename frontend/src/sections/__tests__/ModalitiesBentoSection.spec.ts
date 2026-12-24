import { describe, expect, it } from 'vitest';
import { getCollection } from 'astro:content';
import { renderAstro } from '@/test/render-astro';
import ModalitiesBentoSection from '../ModalitiesBentoSection.astro';

const EXPECTED_MODALITIES = [
  { name: 'Breaking 1vs1', slug: 'breaking-1vs1' },
  { name: 'Breaking 2vs2', slug: 'breaking-2vs2' },
  { name: 'Batalha Kids', slug: 'batalha-kids' },
  { name: 'Free Step', slug: 'free-step' },
  { name: 'Cyphers', slug: 'cyphers' },
] as const;

describe('SPEC 05 — T4: ModalitiesBentoSection (R1, R3, I4)', () => {
  it('exibe as 5 modalidades reais em Bento Grid mobile-first com links /batalhas#<slug> e imagens otimizadas', async () => {
    const modalities = (await getCollection('modalities')).map(
      (entry) => entry.data
    );

    const { getByRole, container, cleanup } = await renderAstro(
      ModalitiesBentoSection,
      {
        props: { modalities },
      }
    );

    try {
      const heading = getByRole('heading', { level: 2 });
      expect(heading.textContent).toMatch(/modalidades|batalhas/i);

      for (const expected of EXPECTED_MODALITIES) {
        const cardLink = getByRole('link', {
          name: new RegExp(expected.name, 'i'),
        });
        expect(cardLink.getAttribute('href')).toBe(`/batalhas#${expected.slug}`);
      }

      const grid = container.querySelector('[data-bento-grid]');
      expect(grid).not.toBeNull();
      const gridClasses = grid?.getAttribute('class') ?? '';
      expect(gridClasses).toContain('grid-cols-1');
      expect(gridClasses).toMatch(/\bmd:grid-cols-/);
      expect(gridClasses).toMatch(/\blg:grid-cols-/);

      const images = container.querySelectorAll('img');
      expect(images.length).toBe(5);
      for (const img of images) {
        expect(img.getAttribute('loading')).toBe('lazy');
        expect(img.getAttribute('decoding')).toBe('async');
        expect(img.className).toContain('object-cover');
        expect(img.className).toMatch(/\bobject-(center|top)\b/);
      }

      expect(container.innerHTML).not.toContain('bg-lambe');
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });
});
