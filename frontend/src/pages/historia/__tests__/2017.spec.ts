import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import Page2017 from '../2017.astro';

const PAGE_URL = 'https://encontroculturalob.com.br/historia/2017';
const YOUTUBE_URL = 'https://youtu.be/XNHV3nAFTew?si=_trWpjO7DswRxQ3I';
const SOURCE_PATH = fileURLToPath(new URL('../2017.astro', import.meta.url));

describe('SPEC 14 — História Completa da 1ª Edição (2017)', () => {
  it('renderiza exatamente 1 <h1>, metadados oficiais, canonical e og:image raster', async () => {
    const { getAllByRole, getAllByText, getByText, document, cleanup } =
      await renderAstro(Page2017, { request: new Request(PAGE_URL) });

    try {
      expect(document.documentElement.getAttribute('data-edition-theme')).toBe(
        '2017'
      );
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent?.trim()).toBe(
        '1º Encontro Cultural de Ouro Branco'
      );

      expect(getAllByText(/Agosto de 2017/i).length).toBeGreaterThan(0);
      expect(
        getAllByText(/Quadra Poliesportiva de Ouro Branco/i).length
      ).toBeGreaterThan(0);
      expect(
        getByText(
          /O início do encontro das culturas esquecidas no Sertão Alagoano/i
        )
      ).toBeTruthy();

      const canonical = document
        .querySelector('link[rel="canonical"]')
        ?.getAttribute('href');
      expect(canonical).toMatch(/\/historia\/2017\/?$/);

      const ogImage = document
        .querySelector('meta[property="og:image"]')
        ?.getAttribute('content');
      expect(ogImage).toBeTruthy();
      expect(ogImage).not.toContain('favicon.svg');
      expect(ogImage).toMatch(
        /(\.(jpe?g|png|webp|avif)|[?&]f=(jpe?g|png|webp|avif))(&|\?|$)/i
      );
    } finally {
      await cleanup();
    }
  });

  it('usa YouTubeFacade no vídeo oficial de apresentação com zero <iframe> inicial', async () => {
    const { container, cleanup } = await renderAstro(Page2017, {
      request: new Request(PAGE_URL),
    });

    try {
      expect(container.querySelectorAll('iframe')).toHaveLength(0);

      const facade = container.querySelector('[data-youtube-facade]');
      expect(facade).toBeTruthy();
      expect(facade?.getAttribute('data-youtube-video-id')).toBe('XNHV3nAFTew');

      const externalLink = facade?.querySelector(
        `a[href="${YOUTUBE_URL}"]`
      );
      expect(externalLink).toBeTruthy();
      expect(externalLink?.getAttribute('target')).toBe('_blank');
      expect(externalLink?.getAttribute('rel')).toBe('noopener noreferrer');
      expect(externalLink?.textContent).toContain('(abre em nova aba)');
    } finally {
      await cleanup();
    }
  });

  it('renderiza os 3 momentos cronológicos com IDs únicos e sem seção de pódio ou tabela', async () => {
    const { container, cleanup } = await renderAstro(Page2017, {
      request: new Request(PAGE_URL),
    });

    try {
      const chapters = Array.from(
        container.querySelectorAll('[data-story-chapter]')
      );
      expect(chapters).toHaveLength(3);

      expect(chapters[0].getAttribute('id')).toBe('momento-1');
      expect(chapters[0].textContent).toMatch(/Junior GS/i);
      expect(chapters[0].textContent).toMatch(/Ouro Free Dancers/i);

      expect(chapters[1].getAttribute('id')).toBe('momento-2');
      expect(chapters[1].textContent).toMatch(/escolas/i);
      expect(chapters[1].textContent).toMatch(/Ouro Branco/i);

      expect(chapters[2].getAttribute('id')).toBe('momento-3');
      expect(chapters[2].textContent).toMatch(/Free Step/i);
      expect(chapters[2].textContent).toMatch(/Breaking/i);

      const storyMediaIds = Array.from(
        container.querySelectorAll('[data-story-media]')
      ).map((el) => el.getAttribute('data-media-id'));
      expect(storyMediaIds).toEqual([
        'story-2017-evento',
        'story-2017-escolas',
        'story-2017-principal',
      ]);

      const archiveIds = new Set(
        Array.from(container.querySelectorAll('[data-archive-item]')).map((el) =>
          el.getAttribute('id')
        )
      );
      for (const storyId of storyMediaIds) {
        expect(archiveIds.has(storyId)).toBe(false);
      }

      expect(container.querySelector('#podio')).toBeNull();
      expect(container.querySelectorAll('table')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('exibe seção #fotos com 14 fotos sem filtros/tags, sem seção #videos e navegação para 2018', async () => {
    const { container, getByRole, html, cleanup } = await renderAstro(Page2017, {
      request: new Request(PAGE_URL),
    });

    try {
      expect(html).not.toMatch(/Cap[ií]tulo\s+0\d/i);
      expect(container.querySelector('[data-archive-filters]')).toBeNull();
      expect(container.querySelector('#videos')).toBeNull();

      const fotosSection = container.querySelector('#fotos');
      expect(fotosSection).toBeTruthy();

      const archiveItems = Array.from(
        fotosSection?.querySelectorAll('[data-archive-item]') ?? []
      );
      expect(archiveItems).toHaveLength(14);
      expect(
        archiveItems.every((item) => item.getAttribute('data-type') === 'image')
      ).toBe(true);

      expect(container.querySelectorAll('[data-filter-group="type"]')).toHaveLength(0);
      expect(container.querySelectorAll('[data-filter-group="tag"]')).toHaveLength(0);

      const yearNav = container.querySelector(
        'nav[aria-label="Alternar edição por ano"]'
      );
      expect(
        yearNav?.querySelector('a[aria-current="page"]')?.getAttribute('href')
      ).toBe('/historia/2017');
      expect(yearNav?.querySelector('a[href="/historia/2018"]')).toBeTruthy();
      expect(container.querySelector('a[href="/historia/2016"]')).toBeNull();

      const quickNav = container.querySelector(
        'nav[aria-label="Atalhos desta edição"]'
      );
      expect(quickNav?.querySelector('a[href="#historia"]')).toBeTruthy();
      expect(quickNav?.querySelector('a[href="#fotos"]')).toBeTruthy();
      expect(quickNav?.querySelector('a[href="#galeria"]')).toBeNull();

      const shareButton = getByRole('button', { name: /Compartilhar edição/i });
      expect(shareButton).toBeTruthy();

      const shareStatus = container.querySelector(
        '[data-share-status][role="status"]'
      );
      expect(shareStatus).toBeTruthy();
      expect(shareStatus?.hasAttribute('hidden')).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('mantém 100% Dark Street e performance 4G sem vídeo nativo, bg-lambe, style inline ou hex hardcoded', async () => {
    const { container, html, cleanup } = await renderAstro(Page2017, {
      request: new Request(PAGE_URL),
    });

    try {
      expect(container.querySelectorAll('video')).toHaveLength(0);
      expect(container.querySelectorAll('iframe')).toHaveLength(0);
      expect(html).not.toContain('bg-lambe');

      const source = readFileSync(SOURCE_PATH, 'utf-8');
      expect(source).not.toMatch(/<video\b/i);
      expect(source).not.toMatch(/<iframe\b/i);
      expect(source).not.toContain('bg-lambe');
      expect(source).not.toMatch(/\bstyle\s*=/i);
      expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    } finally {
      await cleanup();
    }
  });
});
