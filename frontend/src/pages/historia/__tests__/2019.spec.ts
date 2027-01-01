import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import Page2019 from '../2019.astro';

const PAGE_URL = 'https://encontroculturalob.com.br/historia/2019';
const PLAYLIST_ID = 'PLJKi6-29ROP0';
const PLAYLIST_URL =
  'https://youtube.com/playlist?list=PLJKi6-29ROP0&si=juSSHZcOYTgPdOS6';

describe('SPEC 16 — Página /historia/2019 (3ª Edição)', () => {
  it('renderiza exatamente 1 <h1>, data 03 de fevereiro de 2019, subtítulo, YouTubeFacade e zero <iframe> inicial (R1, R2, I2)', async () => {
    const {
      getAllByRole,
      getAllByText,
      getByRole,
      getByText,
      container,
      document,
      html,
      cleanup,
    } = await renderAstro(Page2019, {
      request: new Request(PAGE_URL),
    });

    try {
      expect(document.documentElement.getAttribute('data-edition-theme')).toBe(
        '2019'
      );
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent?.trim()).toBe(
        '3º Encontro Cultural de Ouro Branco'
      );

      expect(getAllByText(/03 de fevereiro de 2019/i).length).toBeGreaterThanOrEqual(1);
      expect(
        getByText('Novos horizontes apareceram: conexões estaduais')
      ).toBeTruthy();
      expect(
        getByText('Quadra Poliesportiva de Ouro Branco — Ouro Branco, AL')
      ).toBeTruthy();
      expect(
        getByRole('button', { name: /Compartilhar edi[cç][aã]o/i })
      ).toBeTruthy();

      const canonical = document.querySelector('link[rel="canonical"]');
      expect(canonical?.getAttribute('href')).toContain('/historia/2019');

      const ogImage = document.querySelector('meta[property="og:image"]');
      expect(ogImage?.getAttribute('content')).toMatch(
        /(\.(jpe?g|png|webp|avif)|[?&]f=(jpe?g|png|webp|avif))(&|\?|$)/i
      );

      const playlistFacade = container.querySelector(
        `[data-youtube-facade][data-youtube-playlist-id="${PLAYLIST_ID}"]`
      );
      expect(playlistFacade).toBeTruthy();
      expect(container.querySelector('#playlist')).toBeNull();
      expect(container.querySelector('a[href="#playlist"]')).toBeNull();

      const historiaSection = container.querySelector('#historia');
      expect(historiaSection).toBeTruthy();
      expect(
        Boolean(playlistFacade!.compareDocumentPosition(historiaSection!) & 4)
      ).toBe(true);

      const playlistLink = playlistFacade?.querySelector<HTMLAnchorElement>(
        `a[href="${PLAYLIST_URL}"]`
      );
      expect(playlistLink).toBeTruthy();
      expect(playlistLink?.getAttribute('target')).toBe('_blank');
      expect(playlistLink?.getAttribute('rel')).toBe('noopener noreferrer');
      expect(playlistLink?.textContent).toContain('(abre em nova aba)');

      expect(container.querySelectorAll('iframe')).toHaveLength(0);
      expect(html).not.toMatch(/<iframe\b/i);
    } finally {
      await cleanup();
    }
  });

  it('renderiza os 3 momentos cronológicos com 1 foto cada, ZERO vídeos embutidos em #historia e os 3 pódios oficiais completos (R3, R4, E1, I2)', async () => {
    const { container, cleanup } = await renderAstro(Page2019, {
      request: new Request(PAGE_URL),
    });

    try {
      const historiaSection = container.querySelector('#historia');
      expect(historiaSection).toBeTruthy();
      const chapters = Array.from(
        historiaSection!.querySelectorAll<HTMLElement>('[data-story-chapter]')
      );
      expect(chapters).toHaveLength(3);

      // 1º Momento (Manhã)
      expect(chapters[0].textContent).toMatch(/Manh[aã]/i);
      expect(chapters[0].textContent).toMatch(/Free Step/i);
      expect(chapters[0].textContent).toMatch(/Sergipe/i);
      expect(chapters[0].textContent).toMatch(/Wilas Freestyle/i);
      expect(chapters[0].textContent).toMatch(/Devanio Soares/i);
      expect(
        chapters[0].querySelectorAll('[data-story-media][data-type="image"]')
      ).toHaveLength(1);

      // 2º Momento (Tarde) — apenas 1 foto, sem vídeos embutidos (vídeos ficam em #videos)
      expect(chapters[1].textContent).toMatch(/Tarde/i);
      expect(chapters[1].textContent).toMatch(/Breaking/i);
      expect(chapters[1].textContent).toMatch(/1vs1/i);
      expect(chapters[1].textContent).toMatch(/2vs2/i);
      expect(chapters[1].textContent).toMatch(/cypher/i);
      expect(
        chapters[1].querySelectorAll('[data-story-media][data-type="image"]')
      ).toHaveLength(1);

      // 3º Momento (Encerramento)
      expect(chapters[2].textContent).toMatch(/Encerramento/i);
      expect(chapters[2].textContent).toMatch(
        /[uú]nica representante do Rap/i
      );
      expect(chapters[2].textContent).toMatch(/trof[eé]u comemorativo/i);
      expect(
        chapters[2].querySelectorAll('[data-story-media][data-type="image"]')
      ).toHaveLength(1);

      expect(
        historiaSection!.querySelectorAll('[data-story-media][data-type="image"]')
      ).toHaveLength(3);
      expect(
        historiaSection!.querySelectorAll('[data-story-media][data-type="video"]')
      ).toHaveLength(0);
      expect(
        historiaSection!.querySelectorAll('button[data-video-facade]')
      ).toHaveLength(0);

      // Seção #podio com os 3 pódios completos
      const podiumSection = container.querySelector('#podio');
      expect(podiumSection).toBeTruthy();
      const podiumText = podiumSection?.textContent ?? '';

      // Free Step
      expect(podiumText).toContain('Free Step');
      expect(podiumText).toContain('Devanio Soares');
      expect(podiumText).toContain('Mestre VH');
      expect(podiumText).toContain('Aílon Silva');

      // Breaking 1vs1
      expect(podiumText).toContain('Breaking 1vs1');
      expect(podiumText).toContain('Bboy Clif');
      expect(podiumText).toContain('Bboy Cobra');
      expect(podiumText).toContain('Bboy Caranguejo');

      // Breaking 2vs2
      expect(podiumText).toContain('Breaking 2vs2');
      expect(podiumText).toContain('Bboy Ciel & Bboy Jeferson');
      expect(podiumText).toContain('Bboy Chaverico & Bboy Junior GS');
      expect(podiumText).toContain('Bboy Beat & Bboy Caranguejo');
    } finally {
      await cleanup();
    }
  });

  it('exibe o cartaz oficial com jurados corrigidos, omite Oz Tenório, exibe 16 registros na galeria, navegação e respeita invariantes Dark Street (R5, R6, E2, I1, I2, I3, I4)', async () => {
    const { container, document, html, cleanup } = await renderAstro(Page2019, {
      request: new Request(PAGE_URL),
    });

    try {
      // ASSERT CRÍTICO OBRIGATÓRIO: ZERO ocorrência de Oz Tenório
      expect(html).not.toMatch(/oz\s+ten[oó]rio/i);

      // Seção #cartaz
      const cartazSection = container.querySelector('#cartaz');
      expect(cartazSection).toBeTruthy();
      expect(cartazSection?.innerHTML).toContain('cartaz-2019');

      const cartazFigure = cartazSection?.querySelector(
        '[data-story-media][data-media-instagram="https://www.instagram.com/p/BswlcJihrMT/"]'
      );
      expect(cartazFigure).toBeTruthy();
      expect(
        cartazFigure?.querySelector('button[data-lightbox-trigger]')
      ).toBeTruthy();

      const cartazText = cartazSection?.textContent ?? '';
      expect(cartazText).toContain('9h às 17h');
      expect(cartazText).toMatch(/Entrada gratuita/i);
      expect(cartazText).toContain('Wilas Freestyle');
      expect(cartazText).toContain('Matheus JG BMX');
      expect(cartazText).toContain("Cypher MC's");
      expect(cartazText).toContain('Racha Show Free Step');

      // Bancada de jurados corrigida
      expect(cartazText).toContain('Bboy Junior GS');
      expect(cartazText).toContain('Bboy Chaverico');
      expect(cartazText).toContain('Bboy Ciel');
      expect(cartazText).toContain('MR. VH');
      expect(cartazText).toContain('Bboy Clif');
      expect(cartazText).toContain('Bboy Borracha');
      expect(cartazText).toContain('Bboy Joedson');

      // Seções separadas: #fotos (16 fotos) e #videos (12 vídeos) sem filtros/tags
      expect(html).not.toMatch(/Cap[ií]tulo\s+0\d/i);
      expect(container.querySelector('[data-archive-filters]')).toBeNull();
      expect(container.querySelectorAll('[data-filter-group="type"]')).toHaveLength(0);
      expect(container.querySelectorAll('[data-filter-group="tag"]')).toHaveLength(0);

      const fotosSection = container.querySelector('#fotos');
      const videosSection = container.querySelector('#videos');
      expect(fotosSection).toBeTruthy();
      expect(videosSection).toBeTruthy();
      expect(
        fotosSection?.querySelectorAll('[data-archive-item][data-type="image"]')
      ).toHaveLength(16);
      expect(
        videosSection?.querySelectorAll('[data-archive-item][data-type="video"]')
      ).toHaveLength(12);

      // Navegação entre anos e atalhos rápidos
      expect(container.querySelector('a[href="/historia/2018"]')).toBeTruthy();
      expect(container.querySelector('a[href="/historia/2020"]')).toBeTruthy();
      for (const anchor of [
        '#historia',
        '#podio',
        '#cartaz',
        '#fotos',
        '#videos',
      ]) {
        expect(container.querySelector(`a[href="${anchor}"]`)).toBeTruthy();
      }
      expect(container.querySelector('a[href="#playlist"]')).toBeNull();
      expect(container.querySelector('a[href="#galeria"]')).toBeNull();

      // Sem IDs duplicados no DOM
      const ids = Array.from(document.querySelectorAll('[id]')).map(
        (el) => el.id
      );
      const uniqueIds = new Set(ids);
      expect(ids.length).toBe(uniqueIds.size);

      // Performance 4G e estética 100% Dark Street
      expect(container.querySelectorAll('video')).toHaveLength(0);
      expect(container.querySelectorAll('iframe')).toHaveLength(0);
      expect(html).not.toContain('bg-lambe');
      expect(container.querySelectorAll('[style]')).toHaveLength(0);

      // Checagem estática do arquivo-fonte 2019.astro
      const astroSource = readFileSync(
        new URL('../2019.astro', import.meta.url),
        'utf-8'
      );
      expect(astroSource).not.toContain('bg-lambe');
      expect(astroSource).not.toMatch(/\bstyle\s*=/);
      expect(astroSource).not.toMatch(
        /#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?(?:[0-9a-fA-F]{2})?\b/
      );
      expect(astroSource).not.toMatch(/oz\s+ten[oó]rio/i);
    } finally {
      await cleanup();
    }
  });
});
