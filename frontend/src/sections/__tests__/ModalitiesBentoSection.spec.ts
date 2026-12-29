import { describe, expect, it } from 'vitest';
import { getCollection } from 'astro:content';
import { renderAstro } from '@/test/render-astro';
import ModalitiesBentoSection from '../ModalitiesBentoSection.astro';

const EXPECTED_HOME_MODALITIES = [
  { name: 'Breaking 1vs1', slug: 'breaking-1vs1' },
  { name: 'Breaking 2vs2', slug: 'breaking-2vs2' },
] as const;

describe('SPEC 20 — T2: ModalitiesBentoSection (Apenas Breaking 1vs1 e Breaking 2vs2)', () => {
  it('exibe H2 "Modalidades", CTA para /modalidades e exatamente os 2 cards principais (Breaking 1vs1 e Breaking 2vs2)', async () => {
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

      const rulesCta = getByRole('link', {
        name: /ver regras|modalidades/i,
      });
      expect(rulesCta.getAttribute('href')).toBe('/modalidades');
      expect(rulesCta.className).toContain('min-h-12');

      const articleLinks = Array.from(
        container.querySelectorAll<HTMLAnchorElement>('[data-bento-grid] article a')
      );
      expect(articleLinks).toHaveLength(2);

      EXPECTED_HOME_MODALITIES.forEach((expected, index) => {
        expect(articleLinks[index].getAttribute('href')).toBe(
          `/modalidades#${expected.slug}`
        );
        expect(articleLinks[index].textContent).toContain(expected.name);
      });

      expect(container.textContent).not.toMatch(/Free Step|All Style|Batalha Kids|Grafite|Conhecimento/i);

      const grid = container.querySelector('[data-bento-grid]');
      expect(grid).not.toBeNull();
      const gridClasses = grid?.getAttribute('class') ?? '';
      expect(gridClasses).toContain('grid-cols-1');
      expect(gridClasses).toContain('md:grid-cols-2');

      const images = Array.from(container.querySelectorAll('img'));
      expect(images).toHaveLength(2);
      images.forEach((img) => {
        expect(img.getAttribute('loading')).toBe('lazy');
        expect(img.getAttribute('decoding')).toBe('async');
        expect(img.className).toContain('object-cover');
      });

      expect(container.innerHTML).not.toContain('bg-lambe');
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });
});
