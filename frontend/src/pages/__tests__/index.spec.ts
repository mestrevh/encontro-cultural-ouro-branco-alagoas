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
  'supporters-marquee',
  'event-info',
] as const;

describe('SPEC 21 & SPEC 22 — T1: Página Inicial / (Hero Centralizado + Apoiadores + Local & Acesso)', () => {
  it('renderiza título sem ECOB, exatamente 1 <h1>, os 3 blocos limpos e zero Código da Roda', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(IndexPage);

    try {
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.documentElement.getAttribute('data-edition-theme')).toBeNull();
      expect(document.title).toBe('Encontro Cultural de Ouro Branco - AL');

      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');

      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/5ª Edi[cç][aã]o.*Batalha.*de Ouro/i);

      const sectionBlocks = Array.from(
        main.querySelectorAll('[data-home-section]')
      );
      expect(
        sectionBlocks.map((el) => el.getAttribute('data-home-section'))
      ).toEqual([...EXPECTED_SECTION_ORDER]);

      // Bloco 1: Hero direto com botão Programação
      const hero = main.querySelector('[data-home-section="fifth-edition-hero"]');
      expect(hero).not.toBeNull();
      expect(hero?.querySelector('[aria-roledescription="carousel"]')).toBeNull();
      expect(hero?.querySelectorAll('button')).toHaveLength(0);
      const progBtn = within(hero as HTMLElement).getByRole('link', {
        name: /^Programa[cç][aã]o$/i,
      });
      expect(progBtn.getAttribute('href')).toBe('/programacao');

      // Bloco 2: Patrocinadores + Fita Amarela de Apoiadores via Pix (R$ 10,00)
      const supporters = main.querySelector(
        '[data-home-section="supporters-marquee"]'
      );
      expect(supporters).not.toBeNull();
      expect(supporters?.querySelector('section#apoiadores')).not.toBeNull();
      expect(supporters?.querySelector('[data-sponsors-marquee]')).not.toBeNull();
      expect(supporters?.querySelector('[data-supporters-ribbon]')).not.toBeNull();
      expect(supporters?.textContent).toMatch(/Patrocinadores/i);

      const pixBox = supporters?.querySelector('[data-pix-support]');
      expect(pixBox).not.toBeNull();
      const pixPayload = pixBox?.getAttribute('data-pix-payload') ?? '';
      expect(pixPayload).toContain('viih.torugo@gmail.com');
      expect(pixPayload).toContain('5303986540510.00');
      expect(pixBox?.textContent).toContain('R$ 10,00');
      expect(pixBox?.textContent).not.toMatch(/Chave Pix/i);
      expect(pixBox?.textContent).toMatch(/comprovante/i);
      const qrSvg = within(pixBox as HTMLElement).getByRole('img', {
        name: /QR Code Pix.*R\$\s*10,00/i,
      });
      expect(qrSvg.querySelector('path')).not.toBeNull();
      const copyPixBtn = within(pixBox as HTMLElement).getByRole('button', {
        name: /Copiar Pix.*R\$\s*10,00/i,
      });
      expect(copyPixBtn.className).toContain('min-h-12');

      const igLink = supporters?.querySelector<HTMLAnchorElement>(
        'a[href="https://www.instagram.com/encontro_cultural_ob/"]'
      );
      expect(igLink).not.toBeNull();
      expect(igLink?.getAttribute('target')).toBe('_blank');
      expect(igLink?.getAttribute('rel')).toContain('noopener');
      expect(igLink?.textContent).toMatch(/\(abre em nova aba\)/i);

      // Bloco 3: Informações Diretas — apenas Local & Acesso
      const eventInfo = main.querySelector('[data-home-section="event-info"]');
      expect(eventInfo).not.toBeNull();
      expect(eventInfo?.textContent).toMatch(/Local & Acesso/i);
      expect(eventInfo?.textContent).toMatch(/Ouro Branco/i);
      expect(eventInfo?.textContent).not.toMatch(/Atualiza[cç][oõ]es & Apoio/i);
      expect(eventInfo?.querySelector('a[href="/historia"]')).toBeNull();
      const mapsLink = eventInfo?.querySelector<HTMLAnchorElement>(
        'a[href*="google.com/maps"]'
      );
      expect(mapsLink).not.toBeNull();
      expect(mapsLink?.getAttribute('target')).toBe('_blank');
      expect(mapsLink?.textContent).toMatch(/\(abre em nova aba\)/i);

      // Removidos da Home: programação detalhada, modalidades, código da roda
      expect(main.querySelector('[data-home-section="schedule-poster"]')).toBeNull();
      expect(main.querySelector('[data-home-section="modalities"]')).toBeNull();
      expect(main.querySelector('[data-bento-grid]')).toBeNull();
      expect(html).not.toMatch(/c[oó]digo da roda|codigo-da-roda/i);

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

      expect(main.querySelectorAll('.bg-lambe')).toHaveLength(0);
      expect(html).not.toContain('bg-lambe');

      const mainLinks = within(main).getAllByRole('link');
      for (const link of mainLinks) {
        const href = link.getAttribute('href') ?? '';
        expect(href.trim().length).toBeGreaterThan(0);
        expect(href.trim()).not.toBe('#');
        expect(href.trim()).not.toMatch(/^\/batalhas(?:#|\/|$)/);
        expect(href.trim()).not.toContain('/historia/proxima-edicao');
      }

      expect(document.querySelectorAll('video')).toHaveLength(0);
      expect(document.querySelectorAll('iframe')).toHaveLength(0);
      expect(document.querySelectorAll('a button')).toHaveLength(0);
      expect(document.querySelectorAll('[style]')).toHaveLength(0);
      expect(document.body.className).toContain('overflow-x-clip');
      expect(html).not.toMatch(/\bECOB\b/);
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
