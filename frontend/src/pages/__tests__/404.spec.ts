import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import NotFoundPage from '@/pages/404.astro';

const notFoundPagePath = path.resolve(__dirname, '../404.astro');

describe('SPEC 01 & SPEC 12 — Página 404 100% Dark Street (R3, E5, I3, I5)', () => {
  it('usa BaseLayout com noindex, main#conteudo-principal único, heading h1 em português e links funcionais para / e /acervo', async () => {
    const { getByRole, getAllByRole, queries, document, html, cleanup } =
      await renderAstro(NotFoundPage);

    try {
      expect(html).toContain('404');
      expect(typeof queries.getByRole).toBe('function');
      expect(typeof queries.getByLabelText).toBe('function');
      expect(typeof queries.getByText).toBe('function');
      expect(typeof queries.getByAltText).toBe('function');

      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.title).toMatch(/página não encontrada/i);

      // SPEC 12 R3/I3: meta robots noindex e canonical /404
      const robots = document.querySelector('meta[name="robots"]');
      expect(robots?.getAttribute('content')).toContain('noindex');
      const canonical = document.querySelector('link[rel="canonical"]');
      expect(canonical?.getAttribute('href')).toBe(
        'https://encontroculturalob.com.br/404'
      );

      // Exatamente um <main id="conteudo-principal"> (sem <main> duplicado do Layout legado)
      const mains = getAllByRole('main');
      expect(mains).toHaveLength(1);
      const main = mains[0];
      expect(main.id).toBe('conteudo-principal');

      const mainQueries = within(main);

      const heading = mainQueries.getByRole('heading', { level: 1 });
      expect(heading.textContent).toMatch(/página não encontrada|não encontrada/i);
      expect(heading.className).toContain('font-display');
      expect(heading.className).toContain('text-algodao');

      const homeLink = mainQueries.getByRole('link', { name: /início|voltar/i });
      expect(homeLink.getAttribute('href')).toBe('/');

      const acervoLink = mainQueries.getByRole('link', { name: /hist[oó]ria/i });
      expect(acervoLink.getAttribute('href')).toBe('/historia/2017');
    } finally {
      await cleanup();
    }
  });

  it('cumpre requisitos Mobile-First e 100% Dark Street (alvos >= 48px, zero stone-*/amber-*, zero bg-lambe, zero hex hardcoded e zero style inline)', async () => {
    const { getByRole, document, html, cleanup } = await renderAstro(NotFoundPage);

    try {
      const main = getByRole('main');
      const mainQueries = within(main);

      const homeLink = mainQueries.getByRole('link', { name: /início|voltar/i });
      const acervoLink = mainQueries.getByRole('link', { name: /hist[oó]ria/i });

      for (const link of [homeLink, acervoLink]) {
        const classes = link.getAttribute('class') ?? '';
        expect(classes).toMatch(/\bmin-h-(12|\[48px\])\b/);
        expect(link.querySelector('button')).toBeNull();
      }

      expect(main.querySelectorAll('a button').length).toBe(0);
      expect(main.hasAttribute('style')).toBe(false);
      expect(document.querySelectorAll('[style]').length).toBe(0);

      const mainClasses = main.getAttribute('class') ?? '';
      expect(mainClasses).toMatch(/\boverflow-x-(clip|hidden)\b|\boverflow-hidden\b/);

      // SPEC 12 R3/I5: 100% Dark Street — zero stone-*, amber-* e bg-lambe
      expect(html).not.toMatch(/\b(?:bg|text|border|outline|ring)-(?:stone|amber)-\d+/);
      expect(html).not.toContain('bg-lambe');

      const source = fs.readFileSync(notFoundPagePath, 'utf-8');
      expect(source).not.toContain('@/layouts/Layout.astro');
      expect(source).toContain('@/layouts/BaseLayout.astro');
      expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(source).not.toMatch(/\bstyle\s*=/i);
    } finally {
      await cleanup();
    }
  });
});
