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

describe('SPEC 05 & SPEC 11 — T4/T2: ModalitiesBentoSection (R1, R3, R4, I2, I4, I5)', () => {
  it('exibe H2 "Modalidades", CTA "Ver regras completas" -> /modalidades e as 5 modalidades reais em Bento Grid mobile-first com links /modalidades#<slug> e imagens otimizadas', async () => {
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
      expect(heading.textContent?.trim()).toBe('Modalidades');

      const rulesCta = getByRole('link', { name: /ver regras completas/i });
      expect(rulesCta.getAttribute('href')).toBe('/modalidades');

      for (const expected of EXPECTED_MODALITIES) {
        const cardLink = getByRole('link', {
          name: new RegExp(expected.name, 'i'),
        });
        expect(cardLink.getAttribute('href')).toBe(
          `/modalidades#${expected.slug}`
        );
      }

      // SPEC 11 (I2): nenhum link interno pode apontar para /batalhas
      const allLinks = Array.from(container.querySelectorAll('a'));
      for (const link of allLinks) {
        expect(link.getAttribute('href') ?? '').not.toMatch(
          /^\/batalhas(?:#|\/|$)/
        );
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
