import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import NotFoundPage from '@/pages/404.astro';

describe('SPEC 01 — Página 404 (T4: R6, R7, E2 & Mobile-First)', () => {
  it('renderiza heading h1 em português e links funcionais para / e /acervo via renderAstro + Testing Library', async () => {
    const { getByRole, queries, document, html, cleanup } =
      await renderAstro(NotFoundPage);

    try {
      expect(html).toContain('404');
      expect(typeof queries.getByRole).toBe('function');
      expect(typeof queries.getByLabelText).toBe('function');
      expect(typeof queries.getByText).toBe('function');
      expect(typeof queries.getByAltText).toBe('function');

      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.title).toMatch(/página não encontrada/i);

      const main = getByRole('main');
      expect(main).toBeTruthy();

      const mainQueries = within(main);

      const heading = mainQueries.getByRole('heading', { level: 1 });
      expect(heading.textContent).toMatch(/página não encontrada|não encontrada/i);

      const homeLink = mainQueries.getByRole('link', { name: /início|voltar/i });
      expect(homeLink.getAttribute('href')).toBe('/');

      const acervoLink = mainQueries.getByRole('link', { name: /acervo/i });
      expect(acervoLink.getAttribute('href')).toBe('/acervo');
    } finally {
      await cleanup();
    }
  });

  it('cumpre requisitos Mobile-First (alvos táteis >= 48px, zero <button> dentro de <a>, zero CSS inline e proteção contra overflow)', async () => {
    const { getByRole, cleanup } = await renderAstro(NotFoundPage);

    try {
      const main = getByRole('main');
      const mainQueries = within(main);

      const homeLink = mainQueries.getByRole('link', { name: /início|voltar/i });
      const acervoLink = mainQueries.getByRole('link', { name: /acervo/i });

      for (const link of [homeLink, acervoLink]) {
        const classes = link.getAttribute('class') ?? '';
        expect(classes).toMatch(/\bmin-h-(12|\[48px\])\b/);
        expect(link.querySelector('button')).toBeNull();
      }

      expect(main.querySelectorAll('a button').length).toBe(0);
      expect(main.hasAttribute('style')).toBe(false);
      expect(main.querySelectorAll('[style]').length).toBe(0);

      const mainClasses = main.getAttribute('class') ?? '';
      expect(mainClasses).toMatch(/\boverflow-x-(clip|hidden)\b|\boverflow-hidden\b/);
    } finally {
      await cleanup();
    }
  });
});
