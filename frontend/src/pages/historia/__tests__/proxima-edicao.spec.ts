import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import ProximaEdicaoPage from '../proxima-edicao.astro';

const pageSourcePath = path.resolve(__dirname, '../proxima-edicao.astro');

describe('SPEC 13 & SPEC 18 — Página /historia/proxima-edicao (Batalha de Ouro — Uma Lenda Nunca Morre)', () => {
  it('renderiza exatamente 1 <h1>, tema oficial Batalha de Ouro — Uma Lenda Nunca Morre, sem datas inventadas e com link para /historia/2020', async () => {
    const { getAllByRole, getByRole, container, document, html, cleanup } =
      await renderAstro(ProximaEdicaoPage, {
        request: new Request(
          'https://encontroculturalob.com.br/historia/proxima-edicao'
        ),
      });

    try {
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/Pr[oó]xima Edi[cç][aã]o/i);

      const main = getByRole('main');
      expect(main.textContent).toMatch(/Batalha de Ouro/i);
      expect(main.textContent).toMatch(/Uma Lenda Nunca Morre/i);
      expect(main.textContent).toMatch(/A[ií]lon Silva/i);

      const prevLink = getByRole('link', { name: /Cap[ií]tulo de 2020/i });
      expect(prevLink.getAttribute('href')).toBe('/historia/2020');

      const currentChip = container.querySelector('a[aria-current="page"]');
      expect(currentChip?.getAttribute('href')).toBe('/historia/proxima-edicao');

      const ogImage = document
        .querySelector('meta[property="og:image"]')
        ?.getAttribute('content');
      expect(ogImage).toBeTruthy();
      expect(ogImage).not.toContain('favicon.svg');
      expect(ogImage).toMatch(
        /(\.(jpe?g|png|webp|avif)|[?&]f=(jpe?g|png|webp|avif))(&|\?|$)/i
      );

      expect(container.querySelectorAll('time')).toHaveLength(0);
      expect(container.querySelectorAll('video')).toHaveLength(0);
      expect(container.querySelectorAll('iframe')).toHaveLength(0);
      expect(html).not.toContain('bg-lambe');
      expect(html).not.toContain('/acervo');
      expect(hasForbiddenContent(html)).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('exibe as duas imagens oficiais (capa-proxima-edicao e perfil-instagram) via <Picture>, habilita MediaLightbox e apresenta espaços de apoio/patrocínio', async () => {
    const { getByRole, container, document, cleanup } = await renderAstro(
      ProximaEdicaoPage,
      {
        request: new Request(
          'https://encontroculturalob.com.br/historia/proxima-edicao'
        ),
      }
    );

    try {
      const main = getByRole('main');
      const pictures = main.querySelectorAll('picture');
      expect(pictures.length).toBeGreaterThanOrEqual(2);

      const artworkImg = main.querySelector<HTMLImageElement>(
        'img[alt*="Uma Lenda Nunca Morre" i]'
      );
      expect(artworkImg).not.toBeNull();
      expect(artworkImg?.getAttribute('loading')).toBe('eager');
      expect(artworkImg?.getAttribute('fetchpriority')).toBe('high');

      const emblemImgs = main.querySelectorAll<HTMLImageElement>(
        'img[alt*="Brasão oficial" i]'
      );
      expect(emblemImgs.length).toBeGreaterThanOrEqual(1);

      const storyMedia = main.querySelectorAll('[data-story-media]');
      expect(storyMedia.length).toBeGreaterThanOrEqual(2);

      const lightboxTriggers = main.querySelectorAll(
        'button[data-lightbox-trigger]'
      );
      expect(lightboxTriggers.length).toBeGreaterThanOrEqual(2);
      for (const btn of Array.from(lightboxTriggers)) {
        expect(btn.className).toContain('min-h-12');
      }

      const dialog = document.querySelector('dialog[data-media-lightbox]');
      expect(dialog).not.toBeNull();

      // Seção de apoio e patrocínio presente com canal oficial Instagram (@encontro_cultural_ob)
      const supportSection = main.querySelector('section#apoiar');
      expect(supportSection).not.toBeNull();
      expect(supportSection?.textContent).toMatch(/Apoio|Patroc[ií]nio/i);
      expect(supportSection?.querySelectorAll('[data-sponsorship-slot]')).toHaveLength(4);
      const supportIgLink = supportSection?.querySelector<HTMLAnchorElement>(
        'a[href="https://www.instagram.com/encontro_cultural_ob/"]'
      );
      expect(supportIgLink).not.toBeNull();
      expect(supportIgLink?.getAttribute('target')).toBe('_blank');
      expect(supportIgLink?.getAttribute('rel')).toContain('noopener');
      expect(supportIgLink?.textContent).toMatch(/\(abre em nova aba\)/i);
    } finally {
      await cleanup();
    }
  });

  it('mantém zero style inline e zero cores hex hardcoded no fonte de proxima-edicao.astro', () => {
    const source = fs.readFileSync(pageSourcePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
    expect(source).not.toContain('bg-lambe');
  });
});
