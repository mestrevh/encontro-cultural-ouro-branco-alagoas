import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import IndexPage from '../index.astro';

const sectionsDir = path.resolve(__dirname, '../../sections');
const indexPagePath = path.resolve(__dirname, '../index.astro');

const EXPECTED_SECTION_ORDER = [
  'fifth-edition-hero',
  'schedule-poster',
  'modalities',
  'event-info',
] as const;

describe('SPEC 20 — T2: Página Inicial / (5ª Edição Enxuta em 4 Blocos Diretos)', () => {
  it('renderiza exatamente 1 <h1>, os 4 blocos diretos sem AI slop, sem carrossel na Home, programação estilo cartaz e apenas Breaking 1vs1 e 2vs2', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(IndexPage);

    try {
      expect(document.documentElement.lang).toBe('pt-BR');
      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');

      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/5ª Edi[cç][aã]o.*Batalha de Ouro/i);

      const sectionBlocks = Array.from(
        main.querySelectorAll('[data-home-section]')
      );
      expect(
        sectionBlocks.map((el) => el.getAttribute('data-home-section'))
      ).toEqual([...EXPECTED_SECTION_ORDER]);

      // Bloco 1: Hero direto sem carrossel
      const hero = main.querySelector('[data-home-section="fifth-edition-hero"]');
      expect(hero).not.toBeNull();
      expect(hero?.querySelector('[aria-roledescription="carousel"]')).toBeNull();
      expect(hero?.querySelectorAll('button')).toHaveLength(0);
      expect(hero?.textContent).toMatch(/Uma Lenda Nunca Morre/i);

      // Bloco 2: Programação estilo cartaz (08h-17h, previsão honesta)
      const schedule = main.querySelector('[data-home-section="schedule-poster"]');
      expect(schedule).not.toBeNull();
      expect(schedule?.textContent).toMatch(/8h da Manh[ãa]/i);
      expect(schedule?.textContent).toMatch(/12h.*Pausa/i);
      expect(schedule?.textContent).toMatch(/5h da Tarde/i);
      expect(schedule?.textContent).toMatch(/Previs[aã]o/i);
      expect(schedule?.querySelector('time')).toBeNull();

      // Bloco 3: Modalidades (apenas Breaking 1vs1 e Breaking 2vs2)
      const modalities = main.querySelector('[data-home-section="modalities"]');
      expect(modalities).not.toBeNull();
      const modalityLinks = Array.from(
        modalities?.querySelectorAll<HTMLAnchorElement>('[data-bento-grid] article a') ?? []
      );
      expect(modalityLinks).toHaveLength(2);
      expect(modalityLinks[0].getAttribute('href')).toBe('/modalidades#breaking-1vs1');
      expect(modalityLinks[1].getAttribute('href')).toBe('/modalidades#breaking-2vs2');

      // Bloco 4: Localização + Apoio compacto com Instagram oficial
      const eventInfo = main.querySelector('[data-home-section="event-info"]');
      expect(eventInfo).not.toBeNull();
      expect(eventInfo?.textContent).toMatch(/Ouro Branco/i);
      const igLink = eventInfo?.querySelector<HTMLAnchorElement>(
        'a[href="https://www.instagram.com/encontro_cultural_ob/"]'
      );
      expect(igLink).not.toBeNull();
      expect(igLink?.getAttribute('target')).toBe('_blank');
      expect(igLink?.getAttribute('rel')).toContain('noopener');
      expect(igLink?.textContent).toMatch(/\(abre em nova aba\)/i);

      // og:image e twitter:image raster HTTPS
      const ogImage = document
        .querySelector('meta[property="og:image"]')
        ?.getAttribute('content');
      const twitterImage = document
        .querySelector('meta[name="twitter:image"]')
        ?.getAttribute('content');
      expect(ogImage).toMatch(
        /^https:\/\/encontroculturalob\.com\.br\/.+(\.(jpeg|jpg|png|webp)|[?&]f=(jpeg|jpg|png|webp))(&|$|\?)/i
      );
      expect(ogImage).not.toContain('favicon.svg');
      expect(twitterImage).toBe(ogImage);

      // Zero AI slop legado
      expect(main.querySelectorAll('.bg-lambe')).toHaveLength(0);
      expect(html).not.toContain('bg-lambe');
      expect(main.querySelector('[data-home-section="ticker"]')).toBeNull();
      expect(main.querySelector('[data-home-section="manifesto"]')).toBeNull();
      expect(main.querySelector('[data-home-section="archive-preview"]')).toBeNull();

      // Zero links mortos, zero /batalhas, zero /historia/proxima-edicao
      const mainLinks = within(main).getAllByRole('link');
      for (const link of mainLinks) {
        const href = link.getAttribute('href') ?? '';
        expect(href.trim().length).toBeGreaterThan(0);
        expect(href.trim()).not.toBe('#');
        expect(href.trim()).not.toMatch(/^\/batalhas(?:#|\/|$)/);
        expect(href.trim()).not.toContain('/historia/proxima-edicao');
      }

      // Zero <video>, zero <iframe>, zero <button>, zero style inline
      expect(document.querySelectorAll('video')).toHaveLength(0);
      expect(document.querySelectorAll('iframe')).toHaveLength(0);
      expect(main.querySelectorAll('button')).toHaveLength(0);
      expect(document.querySelectorAll('a button')).toHaveLength(0);
      expect(document.querySelectorAll('[style]')).toHaveLength(0);
      expect(document.body.className).toContain('overflow-x-clip');
      expect(hasForbiddenContent(html)).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('garante zero cores hex hardcoded e zero style inline nos arquivos-fonte de index.astro e src/sections/*.astro', () => {
    const astroFiles = [
      indexPagePath,
      ...fs
        .readdirSync(sectionsDir)
        .filter((file) => file.endsWith('.astro'))
        .map((file) => path.join(sectionsDir, file)),
    ];

    for (const filePath of astroFiles) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const name = path.basename(filePath);
      expect(content, `Cor hex hardcoded em ${name}`).not.toMatch(
        /#[0-9a-fA-F]{3,8}\b/
      );
      expect(content, `Atributo style inline em ${name}`).not.toMatch(
        /\bstyle\s*=/i
      );
    }
  });
});
