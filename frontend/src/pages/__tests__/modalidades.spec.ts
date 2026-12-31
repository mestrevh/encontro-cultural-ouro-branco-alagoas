import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import ModalidadesPage from '../modalidades.astro';
import EventDirectInfoSection from '@/sections/EventDirectInfoSection.astro';

const modalidadesPagePath = path.resolve(__dirname, '../modalidades.astro');
const publicRedirectsPath = path.resolve(__dirname, '../../../public/_redirects');

const EXPECTED_MODALITY_SLUGS = ['breaking-1vs1', 'breaking-2vs2'] as const;

describe('SPEC 20 & SPEC 21 — T2: /modalidades Enxuta (Breaking 1vs1 e Breaking 2vs2) sem Código da Roda', () => {
  it('renderiza /modalidades com 1 <h1>, apenas Breaking 1vs1 e Breaking 2vs2 e ZERO Código da Roda', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(ModalidadesPage, {
        request: new Request('https://encontroculturalob.com.br/modalidades'),
      });

    try {
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.title).toMatch(
        /^Modalidades \| Encontro Cultural de Ouro Branco/i
      );
      const canonicalLink = document.querySelector('link[rel="canonical"]');
      expect(canonicalLink?.getAttribute('href')).toMatch(/\/modalidades$/);

      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');

      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].id).toBe('modalidades-hero-heading');

      // Navegação rápida apenas para as 2 modalidades
      const quickNav = main.querySelector('nav');
      expect(quickNav).not.toBeNull();
      for (const slug of EXPECTED_MODALITY_SLUGS) {
        const anchorLink = quickNav?.querySelector(`a[href="#${slug}"]`);
        expect(anchorLink).not.toBeNull();
        expect(anchorLink?.className).toContain('min-h-12');
      }
      expect(quickNav?.querySelector('a[href="#codigo-da-roda"]')).toBeNull();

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

      // Sem Código da Roda nem modalidades removidas
      expect(main.querySelector('#codigo-da-roda')).toBeNull();
      expect(html).not.toMatch(/c[oó]digo da roda|codigo-da-roda/i);
      expect(main.querySelector('#cultura-e-conhecimento')).toBeNull();
      expect(main.querySelector('#free-step')).toBeNull();
      expect(main.querySelector('#all-style-dance')).toBeNull();
      expect(main.querySelector('#batalha-kids')).toBeNull();

      expect(html).not.toContain('bg-lambe');
      expect(html).not.toMatch(/Comprar Ingressos|Garantir Ingresso/i);
      expect(document.querySelectorAll('a button')).toHaveLength(0);
      expect(document.querySelectorAll('[style]')).toHaveLength(0);
      expect(document.body.className).toContain('overflow-x-clip');
      expect(html).not.toMatch(/\bECOB\b/);
      expect(hasForbiddenContent(html)).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('valida redirects em public/_redirects', () => {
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

  it('valida EventDirectInfoSection apenas com Local & Acesso, sem Código da Roda e com link Google Maps acessível', async () => {
    const info = await renderAstro(EventDirectInfoSection);
    try {
      expect(info.html).not.toMatch(/c[oó]digo da roda|codigo-da-roda/i);
      expect(info.container.querySelector('a[href="/modalidades#codigo-da-roda"]')).toBeNull();
      expect(info.container.textContent).toMatch(/Local & Acesso/i);
      expect(info.container.textContent).not.toMatch(/Atualiza[cç][oõ]es & Apoio/i);

      const externalLinks = Array.from(
        info.container.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')
      );
      expect(externalLinks).toHaveLength(1);
      expect(externalLinks[0].getAttribute('href')).toContain('google.com/maps');
      expect(externalLinks[0].getAttribute('rel')).toContain('noopener');
      const srHint = externalLinks[0].querySelector('.sr-only');
      expect(srHint?.textContent).toMatch(/abre em nova aba/i);
    } finally {
      await info.cleanup();
    }
  });

  it('garante zero cores hex hardcoded, zero style inline e zero codigo-da-roda no fonte de modalidades.astro', () => {
    const source = fs.readFileSync(modalidadesPagePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
    expect(source).not.toMatch(/href=["'`]\/batalhas/i);
    expect(source).not.toMatch(/c[oó]digo da roda|codigo-da-roda/i);
    expect(source).not.toContain('bg-lambe');
  });
});
