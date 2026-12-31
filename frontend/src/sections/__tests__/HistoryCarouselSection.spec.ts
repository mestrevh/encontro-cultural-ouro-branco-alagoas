import { describe, expect, it } from 'vitest';
import { getCollection } from 'astro:content';
import { renderAstro } from '@/test/render-astro';
import { resolveHeroSlides } from '@/data/hero-slides';
import HistoryCarouselSection from '../HistoryCarouselSection.astro';

async function getRealHeroGallery() {
  return (await getCollection('gallery')).map((entry) => entry.data);
}

describe('SPEC 09, SPEC 20 & SPEC 24 — T4: HistoryCarouselSection (Carrossel limpo na página História)', () => {
  it('renderiza região WAI-ARIA carousel com 5 slides HD reais (2017–2020), LCP no slide 0, letras com contorno, zero controles sobrepostos e anos abaixo do carrossel', async () => {
    const gallery = await getRealHeroGallery();
    const heroSlides = resolveHeroSlides(gallery);
    expect(heroSlides).toHaveLength(5);

    const { getAllByRole, getByRole, container, cleanup } = await renderAstro(
      HistoryCarouselSection,
      {
        props: {
          slides: heroSlides,
          years: [2017, 2018, 2019, 2020],
        },
      }
    );

    try {
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/Hist[oó]ria/i);
      expect(h1s[0].className).toContain('hero-title-outline');

      const descParagraph = container.querySelector('p.hero-copy-outline');
      expect(descParagraph).not.toBeNull();
      expect(descParagraph?.textContent).toMatch(/Quatro edi[cç][oõ]es/i);

      const carouselRegion = getByRole('region', {
        name: /Fotos históricas do Encontro Cultural de Ouro Branco/i,
      });
      expect(carouselRegion.getAttribute('aria-roledescription')).toBe('carousel');
      expect(carouselRegion.getAttribute('data-autoplay-ms')).toBe('4500');
      expect(carouselRegion.className).toContain('touch-pan-y');

      const statusRegion = container.querySelector('[data-carousel-status]');
      expect(statusRegion).not.toBeNull();
      expect(statusRegion?.getAttribute('aria-live')).toBe('polite');

      const slideEls = Array.from(
        carouselRegion.querySelectorAll<HTMLElement>('[data-carousel-slide]')
      );
      expect(slideEls).toHaveLength(5);

      slideEls.forEach((slideEl, index) => {
        expect(slideEl.getAttribute('role')).toBe('group');
        expect(slideEl.getAttribute('aria-roledescription')).toBe('slide');
        expect(slideEl.getAttribute('aria-label')).toBe(`Foto ${index + 1} de 5`);

        const img = slideEl.querySelector('img');
        expect(img).not.toBeNull();

        if (index === 0) {
          expect(slideEl.getAttribute('data-active')).toBe('true');
          expect(slideEl.hasAttribute('hidden')).toBe(false);
          expect(slideEl.hasAttribute('inert')).toBe(false);
          expect(slideEl.getAttribute('aria-hidden')).toBeNull();
          expect(img?.getAttribute('loading')).toBe('eager');
          expect(img?.getAttribute('fetchpriority')).toBe('high');
          expect(img?.getAttribute('decoding')).toBe('sync');
        } else {
          expect(slideEl.getAttribute('data-active')).toBe('false');
          expect(slideEl.hasAttribute('hidden')).toBe(true);
          expect(slideEl.hasAttribute('inert')).toBe(true);
          expect(slideEl.getAttribute('aria-hidden')).toBe('true');
          expect(img?.getAttribute('loading')).toBe('lazy');
          expect(img?.getAttribute('fetchpriority')).toBe('low');
          expect(img?.getAttribute('decoding')).toBe('async');
        }
      });

      // Zero controles (pausa, anterior, próxima, 01/05, legenda ou seletor de pontos)
      expect(carouselRegion.querySelector('[data-carousel-controls]')).toBeNull();
      expect(carouselRegion.querySelector('[data-carousel-counter]')).toBeNull();
      expect(carouselRegion.querySelector('[data-carousel-toggle]')).toBeNull();
      expect(carouselRegion.querySelector('[data-carousel-prev]')).toBeNull();
      expect(carouselRegion.querySelector('[data-carousel-next]')).toBeNull();
      expect(carouselRegion.querySelectorAll('[data-carousel-dot]')).toHaveLength(0);
      expect(container.querySelectorAll('button')).toHaveLength(0);

      // Navegação para os 4 anos históricos posicionada fora e abaixo do carrossel
      const yearsNav = getByRole('navigation', {
        name: /Acessar edições por ano/i,
      });
      expect(carouselRegion.contains(yearsNav)).toBe(false);
      expect(Boolean(carouselRegion.compareDocumentPosition(yearsNav) & 4)).toBe(
        true
      );

      for (const yr of [2017, 2018, 2019, 2020]) {
        const yrLink = yearsNav.querySelector(`a[href="/historia/${yr}"]`);
        expect(yrLink).not.toBeNull();
        expect(yrLink?.className).toContain('min-h-12');
      }
      expect(container.querySelector('a[href="/historia/proxima-edicao"]')).toBeNull();
      expect(container.textContent).not.toMatch(/Pr[oó]xima Edi[cç][aã]o/i);

      expect(container.querySelectorAll('a button')).toHaveLength(0);
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
      expect(container.innerHTML).not.toContain('bg-lambe');
    } finally {
      await cleanup();
    }
  });

  it('resolveHeroSlides faz fallback seguro quando faltam IDs curados na galeria', async () => {
    const gallery = await getRealHeroGallery();
    const partialGallery = gallery.filter(
      (item) => item.id !== '2018-freestep-premiados-quadra'
    );
    const partialSlides = resolveHeroSlides(partialGallery);
    expect(partialSlides).toHaveLength(4);
    expect(partialSlides[0].id).toBe('2020-rap-celebracao-noturna');

    expect(resolveHeroSlides([])).toEqual([]);
  });
});
