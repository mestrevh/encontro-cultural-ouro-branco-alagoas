import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import ProximaEdicaoPage from '../proxima-edicao.astro';

describe('SPEC 13 — Página /historia/proxima-edicao', () => {
  it('renderiza exatamente 1 <h1>, sem datas inventadas e com link para /historia/2020', async () => {
    const { getAllByRole, getByRole, container, html, cleanup } =
      await renderAstro(ProximaEdicaoPage, {
        request: new Request(
          'https://encontroculturalob.com.br/historia/proxima-edicao'
        ),
      });

    try {
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/Pr[oó]xima Edi[cç][aã]o/i);

      const prevLink = getByRole('link', { name: /Cap[ií]tulo de 2020/i });
      expect(prevLink.getAttribute('href')).toBe('/historia/2020');

      const currentChip = container.querySelector('a[aria-current="page"]');
      expect(currentChip?.getAttribute('href')).toBe('/historia/proxima-edicao');

      expect(container.querySelectorAll('time')).toHaveLength(0);
      expect(container.querySelectorAll('video')).toHaveLength(0);
      expect(html).not.toContain('bg-lambe');
      expect(html).not.toContain('/acervo');
    } finally {
      await cleanup();
    }
  });
});
