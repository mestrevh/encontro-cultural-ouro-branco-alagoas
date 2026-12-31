import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import HistoriaIndexPage from '../index.astro';

const historiaIndexPath = path.resolve(__dirname, '../index.astro');
const proximaEdicaoPagePath = path.resolve(__dirname, '../proxima-edicao.astro');

describe('SPEC 20 — T4: Hub /historia com Carrossel e 4 Edições (Sem Próxima Edição)', () => {
  it('renderiza exatamente 1 <h1>, carrossel WAI-ARIA com 5 fotos HD, linha do tempo com 4 edições (2017–2020) e ZERO Próxima Edição', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(HistoriaIndexPage, {
        request: new Request('https://encontroculturalob.com.br/historia'),
      });

    try {
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.documentElement.getAttribute('data-edition-theme')).toBeNull();
      const canonical = document.querySelector('link[rel="canonical"]');
      expect(canonical?.getAttribute('href')).toMatch(/\/historia$/);

      const ogImage = document
        .querySelector('meta[property="og:image"]')
        ?.getAttribute('content');
      expect(ogImage).toMatch(
        /(\.(jpe?g|png|webp|avif)|[?&]f=(jpe?g|png|webp|avif))(&|\?|$)/i
      );

      const main = getByRole('main');
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/Hist[oó]ria/i);

      // Carrossel WAI-ARIA no topo
      const carousel = main.querySelector('[data-hero-carousel]');
      expect(carousel).not.toBeNull();
      expect(carousel?.getAttribute('role')).toBe('region');
      expect(carousel?.getAttribute('aria-roledescription')).toBe('carousel');
      const slides = carousel?.querySelectorAll('[data-carousel-slide]');
      expect(slides).toHaveLength(5);

      // Linha do tempo com exatamente 4 edições (2017..2020)
      const chapters = Array.from(
        main.querySelectorAll<HTMLElement>('[data-timeline-chapter]')
      );
      expect(chapters).toHaveLength(4);
      expect(chapters.map((c) => c.dataset.timelineChapter)).toEqual([
        '2017',
        '2018',
        '2019',
        '2020',
      ]);

      // Zero Próxima Edição em História
      expect(main.textContent).not.toMatch(/Pr[oó]xima Edi[cç][aã]o/i);
      expect(main.querySelector('a[href="/historia/proxima-edicao"]')).toBeNull();

      // Zero <video>, zero <iframe>, zero bg-lambe, zero style inline
      expect(document.querySelectorAll('video')).toHaveLength(0);
      expect(document.querySelectorAll('iframe')).toHaveLength(0);
      expect(document.querySelectorAll('[style]')).toHaveLength(0);
      expect(html).not.toContain('bg-lambe');
      expect(html).not.toMatch(/\bECOB\b/);
      expect(hasForbiddenContent(html)).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('confirma remoção definitiva de src/pages/historia/proxima-edicao.astro e ausência de hex/style em historia/index.astro', () => {
    expect(fs.existsSync(proximaEdicaoPagePath)).toBe(false);
    const source = fs.readFileSync(historiaIndexPath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
    expect(source).not.toContain('bg-lambe');
  });
});
