import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import ModalidadesPage from '../modalidades.astro';
import EventDirectInfoSection from '@/sections/EventDirectInfoSection.astro';
import SobrePage from '../sobre.astro';

const modalidadesPagePath = path.resolve(__dirname, '../modalidades.astro');
const publicRedirectsPath = path.resolve(__dirname, '../../../public/_redirects');

const EXPECTED_MODALITY_SLUGS = ['breaking-1vs1', 'breaking-2vs2'] as const;

describe('SPEC 20 — T3: /modalidades Enxuta (Breaking 1vs1 e Breaking 2vs2) e Redirects', () => {
  it('renderiza /modalidades com 1 <h1>, apenas Breaking 1vs1 e Breaking 2vs2, Código da Roda Dark Street e zero outras modalidades', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(ModalidadesPage, {
        request: new Request('https://encontroculturalob.com.br/modalidades'),
      });

    try {
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.title).toMatch(
        /^Modalidades \| ECOB — Encontro Cultural de Ouro Branco/i
      );
      const canonicalLink = document.querySelector('link[rel="canonical"]');
      expect(canonicalLink?.getAttribute('href')).toMatch(/\/modalidades$/);

      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');

      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].id).toBe('modalidades-hero-heading');

      // Navegação rápida para as 2 modalidades + Código da Roda
      const quickNav = main.querySelector('nav');
      expect(quickNav).not.toBeNull();
      for (const slug of EXPECTED_MODALITY_SLUGS) {
        const anchorLink = quickNav?.querySelector(`a[href="#${slug}"]`);
        expect(anchorLink).not.toBeNull();
        expect(anchorLink?.className).toContain('min-h-12');
      }
      const codeAnchor = quickNav?.querySelector('a[href="#codigo-da-roda"]');
      expect(codeAnchor).not.toBeNull();
      expect(codeAnchor?.className).toContain('min-h-12');

      // Apenas 2 artigos de modalidade
      const battlesSection = main.querySelector('section#batalhas-e-dancas');
      expect(battlesSection).not.toBeNull();
      const battleArticles = Array.from(
        battlesSection?.querySelectorAll<HTMLElement>('article[id]') ?? []
      );
      expect(battleArticles.map((el) => el.id)).toEqual([
        ...EXPECTED_MODALITY_SLUGS,
      ]);

      battleArticles.forEach((card, index) => {
        const img = card.querySelector('img');
        expect(img).not.toBeNull();
        if (index === 0) {
          expect(img?.getAttribute('loading')).toBe('eager');
          expect(img?.getAttribute('fetchpriority')).toBe('high');
        } else {
          expect(img?.getAttribute('loading')).toBe('lazy');
        }
        expect(card.textContent).toMatch(/Regras Objetivas/i);
        expect(card.textContent).toMatch(/Crit[eé]rios de Avalia[cç][aã]o/i);
      });

      // Não deve existir bloco Cultura Hip Hop & Conhecimento nem modalidades removidas
      expect(main.querySelector('#cultura-e-conhecimento')).toBeNull();
      expect(main.querySelector('#free-step')).toBeNull();
      expect(main.querySelector('#all-style-dance')).toBeNull();
      expect(main.querySelector('#batalha-kids')).toBeNull();
      expect(main.querySelector('#cyphers')).toBeNull();
      expect(main.querySelector('#rap-mcs')).toBeNull();
      expect(main.querySelector('#conhecimento')).toBeNull();
      expect(main.querySelector('#dj')).toBeNull();

      // Código da Roda em 100% Dark Street
      const codeSection = main.querySelector('section#codigo-da-roda');
      expect(codeSection).not.toBeNull();
      expect(codeSection?.className).not.toContain('bg-lambe');
      expect(html).not.toContain('bg-lambe');

      const allLinks = Array.from(document.querySelectorAll('a'));
      for (const link of allLinks) {
        const href = link.getAttribute('href') ?? '';
        expect(href).not.toMatch(/^\/batalhas(?:#|\/|$)/);
        expect(href).not.toContain('/historia/proxima-edicao');
      }

      expect(html).not.toMatch(/Comprar Ingressos|Garantir Ingresso/i);
      expect(document.querySelectorAll('a button')).toHaveLength(0);
      expect(document.querySelectorAll('[style]')).toHaveLength(0);
      expect(document.body.className).toContain('overflow-x-clip');
      expect(hasForbiddenContent(html)).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('valida redirects em public/_redirects incluindo /acervo -> /historia e /historia/proxima-edicao -> /', () => {
    expect(fs.existsSync(publicRedirectsPath)).toBe(true);

    const redirectsLines = fs
      .readFileSync(publicRedirectsPath, 'utf-8')
      .trim()
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    expect(redirectsLines).toEqual([
      '/artistas /modalidades 301',
      '/batalhas /modalidades 301',
      '/acervo /historia 301',
      '/acervo/:year /historia/:year 301',
      '/historia/proxima-edicao / 301',
    ]);
  });

  it('valida links internos consistentes em EventDirectInfoSection e /sobre', async () => {
    const info = await renderAstro(EventDirectInfoSection);
    try {
      const codeLink = info.getByRole('link', {
        name: /c[oó]digo da roda/i,
      });
      expect(codeLink.getAttribute('href')).toBe('/modalidades#codigo-da-roda');

      const externalLinks = Array.from(
        info.container.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')
      );
      expect(externalLinks.length).toBeGreaterThanOrEqual(2);
      for (const extLink of externalLinks) {
        const srHint = extLink.querySelector('.sr-only');
        expect(srHint?.textContent).toMatch(/abre em nova aba/i);
      }
    } finally {
      await info.cleanup();
    }

    const sobre = await renderAstro(SobrePage);
    try {
      const main = sobre.getByRole('main');
      const modalitiesCta = within(main).getByRole('link', {
        name: /ver modalidades/i,
      });
      expect(modalitiesCta.getAttribute('href')).toBe('/modalidades');
    } finally {
      await sobre.cleanup();
    }
  });

  it('garante zero cores hex hardcoded, zero style inline e zero href="/batalhas" no fonte de modalidades.astro', () => {
    const source = fs.readFileSync(modalidadesPagePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
    expect(source).not.toMatch(/href=["'`]\/batalhas/i);
    expect(source).not.toContain('bg-lambe');
  });
});
