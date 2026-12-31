import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import Page2018 from '../2018.astro';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PAGE_SOURCE_PATH = resolve(__dirname, '../2018.astro');

const EXPECTED_SUBTITLE =
  'Início das batalhas de Breaking, cyphers e da 1ª Meet Up de Free Step da Ouro Free Dancers';

const EXPECTED_PLAYLIST_ID = 'PLYfD2v0csARw';
const EXPECTED_PLAYLIST_URL =
  'https://youtube.com/playlist?list=PLYfD2v0csARw&si=1CAu_Zu763GjxVEv';

const EXPECTED_JUDGES = [
  'Bboy Paulinho',
  'Bboy Cicero',
  'Deeh Soares',
  'Vitor Hugo',
  'Ciel',
] as const;

const EXPECTED_SUPPORTERS = [
  'Extilo Extremo',
  'Ouro Mercado',
  'Mercado São Luiz',
  'GG-Construções',
  'Lanchonete Doce Delícia',
  'Dário Frutas e Verduras',
  'Aky-Games',
  'Denis Cabeleireiro',
  'Brandão Supermercado',
  'Mercadinho Compre Bem',
] as const;

describe('SPEC 15 — Página /historia/2018 (2ª Edição)', () => {
  it('T1: renderiza 1 <h1>, metadados oficiais, subtítulo exato e YouTubeFacade sem <iframe> inicial', async () => {
    const {
      getAllByRole,
      getAllByText,
      getByText,
      getByRole,
      container,
      document,
      cleanup,
    } = await renderAstro(Page2018, {
      request: new Request('https://encontroculturalob.com.br/historia/2018'),
    });

    try {
      expect(document.documentElement.getAttribute('data-edition-theme')).toBe(
        '2018'
      );
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent?.trim()).toBe(
        '2º Encontro Cultural de Ouro Branco'
      );

      expect(getAllByText(/Agosto de 2018/i).length).toBeGreaterThanOrEqual(1);
      expect(
        getAllByText(/Quadra Poliesportiva de Ouro Branco/i).length
      ).toBeGreaterThanOrEqual(1);
      expect(getByText(EXPECTED_SUBTITLE)).toBeTruthy();

      const canonical = document.querySelector('link[rel="canonical"]');
      expect(canonical?.getAttribute('href')).toMatch(/\/historia\/2018$/);

      const ogImage = document.querySelector('meta[property="og:image"]');
      expect(ogImage?.getAttribute('content')).toMatch(
        /(\.(jpe?g|png|webp|avif)|[?&]f=(jpe?g|png|webp|avif))(&|\?|$)/i
      );

      const ytFacade = container.querySelector('[data-youtube-facade]');
      expect(ytFacade).not.toBeNull();
      expect(ytFacade?.getAttribute('data-youtube-playlist-id')).toBe(
        EXPECTED_PLAYLIST_ID
      );
      expect(container.querySelector('#playlist')).toBeNull();
      expect(container.querySelector('a[href="#playlist"]')).toBeNull();

      const historiaSection = container.querySelector('#historia');
      expect(historiaSection).not.toBeNull();
      expect(
        Boolean(ytFacade!.compareDocumentPosition(historiaSection!) & 4)
      ).toBe(true);

      const ytLink = getByRole('link', { name: /Abrir playlist no YouTube/i });
      expect(ytLink.getAttribute('href')).toBe(EXPECTED_PLAYLIST_URL);
      expect(ytLink.getAttribute('target')).toBe('_blank');
      expect(ytLink.getAttribute('rel')).toContain('noopener');
      expect(ytLink.getAttribute('rel')).toContain('noreferrer');
      expect(ytLink.textContent).toMatch(/\(abre em nova aba\)/i);

      expect(container.querySelectorAll('iframe')).toHaveLength(0);
      expect(container.querySelectorAll('video')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('T2: apresenta 3 momentos cronológicos em ordem com 1 foto cada, ZERO vídeos embutidos em #historia e campeões registrados', async () => {
    const { container, cleanup } = await renderAstro(Page2018, {
      request: new Request('https://encontroculturalob.com.br/historia/2018'),
    });

    try {
      const historiaSection = container.querySelector('#historia');
      expect(historiaSection).not.toBeNull();
      const chapters = Array.from(
        historiaSection!.querySelectorAll('[data-story-chapter]')
      );
      expect(chapters).toHaveLength(3);

      // 1º Momento (Manhã)
      const firstText = chapters[0].textContent ?? '';
      expect(firstText).toMatch(/Manh[ãa]/i);
      expect(firstText).toMatch(/1ª Meet Up de Free Step/i);
      expect(firstText).toMatch(/8 participantes/i);
      expect(firstText).toContain('Devanio Soares');
      expect(
        chapters[0].querySelectorAll('[data-story-media][data-type="image"]')
      ).toHaveLength(1);

      // 2º Momento (Tarde) — apenas 1 foto, sem vídeos embutidos (vídeos ficam em #videos)
      const secondText = chapters[1].textContent ?? '';
      expect(secondText).toMatch(/Tarde/i);
      expect(secondText).toMatch(/Breaking 1vs1/i);
      expect(secondText).toMatch(/Kids/i);
      expect(secondText).toContain('João Elmir');
      expect(secondText).toMatch(/Inhapi/i);
      expect(secondText).toMatch(/Pernambuco/i);
      expect(
        chapters[1].querySelectorAll('[data-story-media][data-type="image"]')
      ).toHaveLength(1);

      // 3º Momento (Encerramento)
      const thirdText = chapters[2].textContent ?? '';
      expect(thirdText).toMatch(/Encerramento/i);
      expect(thirdText).toMatch(/cypher/i);
      expect(thirdText).toMatch(/duas equipes/i);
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

      // Seção #campeoes
      const campeoesSection = container.querySelector('#campeoes');
      expect(campeoesSection).not.toBeNull();
      const campeoesText = campeoesSection?.textContent ?? '';
      expect(campeoesText).toContain('Devanio Soares');
      expect(campeoesText).toMatch(/Free Step/i);
      expect(campeoesText).toContain('João Elmir');
      expect(campeoesText).toMatch(/Breaking 1vs1/i);

      // ZERO <video> e ZERO <iframe>
      expect(container.querySelectorAll('video')).toHaveLength(0);
      expect(container.querySelectorAll('iframe')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('T3: renderiza Seção 04 (#cartaz) com cartaz, 5 jurados e 10 apoiadores antes de #fotos e #videos (sem filtros/tags) e conformidade Dark Street', async () => {
    const { container, getAllByRole, html, cleanup } = await renderAstro(
      Page2018,
      {
        request: new Request('https://encontroculturalob.com.br/historia/2018'),
      }
    );

    try {
      expect(html).not.toMatch(/Cap[ií]tulo\s+0\d/i);
      expect(container.querySelector('[data-archive-filters]')).toBeNull();

      const historiaSection = container.querySelector('#historia');
      const campeoesSection = container.querySelector('#campeoes');
      const cartazSection = container.querySelector('#cartaz');
      const fotosSection = container.querySelector('#fotos');
      const videosSection = container.querySelector('#videos');
      const nextHookSection = container.querySelector(
        'nav[aria-label="Navegação entre edições"]'
      );

      expect(historiaSection).not.toBeNull();
      expect(campeoesSection).not.toBeNull();
      expect(cartazSection).not.toBeNull();
      expect(fotosSection).not.toBeNull();
      expect(videosSection).not.toBeNull();
      expect(nextHookSection).not.toBeNull();

      // Ordem do DOM: #historia -> #campeoes -> #cartaz -> #fotos -> #videos -> transição
      const DOCUMENT_POSITION_FOLLOWING = 4;
      expect(
        historiaSection!.compareDocumentPosition(campeoesSection!) &
          DOCUMENT_POSITION_FOLLOWING
      ).toBe(DOCUMENT_POSITION_FOLLOWING);
      expect(
        campeoesSection!.compareDocumentPosition(cartazSection!) &
          DOCUMENT_POSITION_FOLLOWING
      ).toBe(DOCUMENT_POSITION_FOLLOWING);
      expect(
        cartazSection!.compareDocumentPosition(fotosSection!) &
          DOCUMENT_POSITION_FOLLOWING
      ).toBe(DOCUMENT_POSITION_FOLLOWING);
      expect(
        fotosSection!.compareDocumentPosition(videosSection!) &
          DOCUMENT_POSITION_FOLLOWING
      ).toBe(DOCUMENT_POSITION_FOLLOWING);
      expect(
        videosSection!.compareDocumentPosition(nextHookSection!) &
          DOCUMENT_POSITION_FOLLOWING
      ).toBe(DOCUMENT_POSITION_FOLLOWING);

      // Cartaz oficial clicável
      const posterFigure = cartazSection?.querySelector('[data-story-media]');
      expect(posterFigure).not.toBeNull();
      expect(posterFigure?.getAttribute('data-media-instagram')).toBe(
        'https://www.instagram.com/p/Bswjpv_BRtp/'
      );
      expect(
        posterFigure?.querySelector('button[data-lightbox-trigger]')
      ).not.toBeNull();
      expect(posterFigure?.querySelector('img')).not.toBeNull();

      // Metadados e modalidades no #cartaz
      const cartazText = cartazSection?.textContent ?? '';
      expect(cartazText).toMatch(/9h às 17h/i);
      expect(cartazText).toMatch(/Entrada gratuita/i);
      expect(cartazText).toMatch(/Breaking/i);
      expect(cartazText).toMatch(/Batalha Kids/i);
      expect(cartazText).toMatch(/Football Freestyle/i);
      expect(cartazText).toMatch(/Free Step/i);

      // 5 jurados
      for (const judge of EXPECTED_JUDGES) {
        expect(cartazText).toContain(judge);
      }

      // Todos os 10 apoiadores nominais
      for (const supporter of EXPECTED_SUPPORTERS) {
        expect(cartazText).toContain(supporter);
      }

      // Seções separadas: 7 fotos em #fotos e 2 vídeos em #videos (zero filtros/tags)
      expect(
        fotosSection?.querySelectorAll('[data-archive-item][data-type="image"]')
      ).toHaveLength(7);
      expect(
        videosSection?.querySelectorAll('[data-archive-item][data-type="video"]')
      ).toHaveLength(2);
      expect(container.querySelectorAll('[data-filter-group="type"]')).toHaveLength(0);
      expect(container.querySelectorAll('[data-filter-group="tag"]')).toHaveLength(0);

      // Navegação entre edições (2017 e 2019)
      const allLinks = getAllByRole('link');
      const hrefs = allLinks.map((a) => a.getAttribute('href'));
      expect(hrefs).toContain('/historia/2017');
      expect(hrefs).toContain('/historia/2019');

      // Zero IDs HTML duplicados
      const idCounts = new Map<string, number>();
      for (const el of Array.from(container.querySelectorAll('[id]'))) {
        const id = el.getAttribute('id')!;
        idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
      }
      const duplicateIds = Array.from(idCounts.entries()).filter(
        ([, count]) => count > 1
      );
      expect(duplicateIds).toEqual([]);

      // Conformidade Dark Street no HTML renderizado e no fonte
      expect(html).not.toContain('bg-lambe');
      expect(container.querySelectorAll('video')).toHaveLength(0);
      expect(container.querySelectorAll('iframe')).toHaveLength(0);

      const pageSource = readFileSync(PAGE_SOURCE_PATH, 'utf-8');
      expect(pageSource).not.toContain('bg-lambe');
      expect(pageSource).not.toMatch(/\bstyle\s*=/i);
      expect(pageSource).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    } finally {
      await cleanup();
    }
  });
});
