import { describe, expect, it } from 'vitest';
import { getCollection } from 'astro:content';
import { renderAstro } from '@/test/render-astro';
import ModalitiesBentoSection from '../ModalitiesBentoSection.astro';

const EXPECTED_HOME_HIGHLIGHTS = [
  { name: 'Breaking 1vs1', slug: 'breaking-1vs1' },
  { name: 'Cyphers', slug: 'cyphers' },
  { name: 'Free Step', slug: 'free-step' },
  { name: 'Breaking 2vs2', slug: 'breaking-2vs2' },
  { name: 'Rap & Batalhas de Rima', slug: 'rap-mcs' },
  { name: 'Conhecimento', slug: 'conhecimento' },
] as const;

describe('SPEC 05, SPEC 11 & SPEC 19 — ModalitiesBentoSection (6 Destaques por Frequência -> 9 Frentes Reais)', () => {
  it('exibe H2 "Modalidades", CTA para /modalidades e exatamente os 6 destaques mais frequentes em Bento Grid mobile-first com links /modalidades#<slug> e imagens otimizadas', async () => {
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
        name: /ver todas as modalidades|ver regras/i,
      });
      expect(rulesCta.getAttribute('href')).toBe('/modalidades');

      const articleLinks = Array.from(
        container.querySelectorAll<HTMLAnchorElement>('[data-bento-grid] article a')
      );
      expect(articleLinks).toHaveLength(6);

      EXPECTED_HOME_HIGHLIGHTS.forEach((expected, index) => {
        expect(articleLinks[index].getAttribute('href')).toBe(
          `/modalidades#${expected.slug}`
        );
        expect(articleLinks[index].textContent).toContain(expected.name);
      });

      // Não exibe Grafite no grid (sem evidência real em 2017–2020)
      expect(container.textContent).not.toMatch(/grafite/i);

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

      const images = Array.from(container.querySelectorAll('img'));
      expect(images.length).toBe(6);
      images.forEach((img) => {
        expect(img.getAttribute('loading')).toBe('lazy');
        expect(img.getAttribute('decoding')).toBe('async');
        expect(img.getAttribute('sizes')).toBe(
          '(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 368px'
        );
        expect(img.className).toContain('object-cover');
        expect(img.className).toMatch(/\bobject-(center|top)\b/);
        expect(img.className).toContain('motion-safe:group-hover:scale-[1.03]');
      });

      // SPEC 12 (R5): Badges sobre fotografia usam scrim escuro de alto contraste
      const badges = Array.from(
        container.querySelectorAll<HTMLElement>('article span.bg-asfalto\\/85')
      );
      expect(badges.length).toBeGreaterThanOrEqual(6);
      for (const badge of badges) {
        expect(badge.className).toContain('backdrop-blur-xs');
      }

      expect(container.innerHTML).not.toContain('bg-lambe');
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });
});
