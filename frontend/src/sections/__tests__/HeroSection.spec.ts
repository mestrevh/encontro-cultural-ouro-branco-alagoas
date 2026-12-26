import { describe, expect, it } from 'vitest';
import { getCollection } from 'astro:content';
import { renderAstro } from '@/test/render-astro';
import {
  EVENT_STATUS,
  validateEventStatus,
  type EventStatusEdicaoAnunciada,
} from '@/data/event-status';
import { resolveHeroSlides } from '@/data/hero-slides';
import HeroSection from '../HeroSection.astro';

async function getRealHeroGallery() {
  return (await getCollection('gallery')).map((entry) => entry.data);
}

async function getRealHeroImage() {
  const gallery = await getRealHeroGallery();
  const photo = gallery.find((entry) => entry.type === 'image' && entry.image);
  if (!photo || !photo.image) {
    throw new Error('Nenhuma foto real encontrada na coleção gallery.');
  }
  return {
    image: photo.image,
    alt: photo.alt,
  };
}

describe('SPEC 05 & SPEC 11 R1 — HeroSection Estático (Degradação Graciosa para 1 Slide)', () => {
  it('renderiza modo estático com único <h1>, imagem eager/high, CTA Modalidades (/modalidades) e zero controles de carrossel quando recebe apenas heroImage (R1, I2, I3, I4)', async () => {
    const heroMedia = await getRealHeroImage();

    const { getAllByRole, getByRole, getByText, getByAltText, container, cleanup } =
      await renderAstro(HeroSection, {
        props: {
          status: EVENT_STATUS,
          heroImage: heroMedia.image,
          heroImageAlt: heroMedia.alt,
        },
      });

    try {
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/Encontro Cultural de Ouro Branco/i);
      expect(h1s[0].className).toContain('font-display');

      // SPEC 12 (R5): Badge sobre fotografia possui scrim escuro de alto contraste
      const badge = getByText(EVENT_STATUS.badgeLabel);
      expect(badge.className).toContain('bg-asfalto/85');
      expect(badge.className).toContain('backdrop-blur-xs');
      expect(getByText(/Breaking, Free Step e Cultura Hip Hop/i)).toBeTruthy();

      const primaryCta = getByRole('link', {
        name: EVENT_STATUS.ctaPrimary.label,
      });
      expect(primaryCta.getAttribute('href')).toBe(EVENT_STATUS.ctaPrimary.href);
      expect(primaryCta.className).toContain('w-full');
      expect(primaryCta.className).toContain('sm:w-auto');
      expect(primaryCta.className).toContain('min-h-12');

      // SPEC 11 R1: CTA secundário padrão aponta para Modalidades (/modalidades)
      const secondaryCta = getByRole('link', { name: /^Modalidades$/i });
      expect(secondaryCta.getAttribute('href')).toBe('/modalidades');
      expect(secondaryCta.className).toContain('w-full');
      expect(secondaryCta.className).toContain('sm:w-auto');
      expect(secondaryCta.className).toContain('min-h-12');
      expect(container.innerHTML).not.toContain('/batalhas');

      const heroImg = getByAltText(heroMedia.alt);
      expect(heroImg.getAttribute('loading')).toBe('eager');
      expect(heroImg.getAttribute('fetchpriority')).toBe('high');
      expect(heroImg.getAttribute('decoding')).toBe('sync');
      expect(container.querySelector('picture')).not.toBeNull();

      // SPEC 08 & 09: Dark Street limpo sem bg-lambe e sem controles no modo 1 slide
      expect(container.innerHTML).not.toContain('bg-asfalto/70');
      expect(container.innerHTML).toContain('bg-gradient-to-t');
      expect(container.innerHTML).not.toContain('bg-lambe');
      expect(container.querySelector('[aria-roledescription="carousel"]')).toBeNull();
      expect(container.querySelectorAll('button')).toHaveLength(0);
      expect(container.querySelectorAll('a button')).toHaveLength(0);
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('reflete automaticamente o estado edicao_anunciada (badge, data confirmada e CTA oficial externo) sem alterar código da Home (R4)', async () => {
    const heroMedia = await getRealHeroImage();

    const announcedStatus = validateEventStatus({
      state: 'edicao_anunciada',
      nextEditionNumber: 5,
      confirmedDateIso: '2026-08-15',
      registrationUrl: 'https://inscricoes.encontroculturalob.com.br',
      badgeLabel: '5ª Edição Confirmada • Inscrições Abertas',
      headline: '5º Encontro Cultural de Ouro Branco',
      subheadline:
        'Breaking, Free Step e Cultura Hip Hop de volta à quadra em Ouro Branco - AL.',
      locationName: 'Ouro Branco — Sertão Alagoano',
      cityState: 'Ouro Branco - AL',
      ctaPrimary: {
        label: 'Inscrever Crew na 5ª Edição',
        href: 'https://inscricoes.encontroculturalob.com.br',
      },
    }) as EventStatusEdicaoAnunciada;

    const { getByRole, getByText, container, cleanup } = await renderAstro(
      HeroSection,
      {
        props: {
          status: announcedStatus,
          heroImage: heroMedia.image,
          heroImageAlt: heroMedia.alt,
        },
      }
    );

    try {
      expect(getByText(announcedStatus.badgeLabel)).toBeTruthy();

      const h1 = getByRole('heading', { level: 1 });
      expect(h1.textContent).toMatch(/5º Encontro Cultural de Ouro Branco/i);

      const timeEl = container.querySelector('time');
      expect(timeEl).not.toBeNull();
      expect(timeEl?.getAttribute('datetime')).toBe('2026-08-15');
      expect(timeEl?.textContent).toMatch(/2026/);

      const primaryCta = getByRole('link', {
        name: announcedStatus.ctaPrimary.label,
      });
      expect(primaryCta.getAttribute('href')).toBe(
        announcedStatus.registrationUrl
      );
      expect(primaryCta.getAttribute('target')).toBe('_blank');
      expect(primaryCta.getAttribute('rel')).toContain('noopener');
      expect(primaryCta.getAttribute('rel')).toContain('noreferrer');
    } finally {
      await cleanup();
    }
  });
});

describe('SPEC 09 — T2: Carrossel Fotográfico Mobile-First no HeroSection (R1, R2, R3, R4, I2, I3, I4, I6)', () => {
  it('renderiza região WAI-ARIA carousel com 5 slides HD reais, LCP blindado no slide 0, controles táteis >= 48px, contador 01 / 05 e zero style inline', async () => {
    const gallery = await getRealHeroGallery();
    const heroSlides = resolveHeroSlides(gallery);
    expect(heroSlides).toHaveLength(5);

    const { getAllByRole, getByRole, container, cleanup } = await renderAstro(
      HeroSection,
      {
        props: {
          status: EVENT_STATUS,
          slides: heroSlides,
        },
      }
    );

    try {
      // Único <h1> estático (arquitetura "Texto Estático, Cenário Vivo")
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);

      // Região semântica WAI-ARIA APG
      const carouselRegion = getByRole('region', {
        name: /Fotos históricas do Encontro Cultural de Ouro Branco/i,
      });
      expect(carouselRegion.getAttribute('aria-roledescription')).toBe('carousel');
      expect(carouselRegion.getAttribute('data-autoplay-ms')).toBe('4500');
      expect(carouselRegion.className).toContain('touch-pan-y');

      // SPEC 12 (R5): Live region já inicia montada com aria-live="polite" (texto só escrito em ação manual)
      const statusRegion = container.querySelector('[data-carousel-status]');
      expect(statusRegion).not.toBeNull();
      expect(statusRegion?.getAttribute('aria-live')).toBe('polite');

      // Exatamente 5 slides com role="group" e blindagem de LCP 4G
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
          expect(slideEl.className).toContain('opacity-100');
          expect(img?.getAttribute('loading')).toBe('eager');
          expect(img?.getAttribute('fetchpriority')).toBe('high');
          expect(img?.getAttribute('decoding')).toBe('sync');
        } else {
          expect(slideEl.getAttribute('data-active')).toBe('false');
          expect(slideEl.hasAttribute('hidden')).toBe(true);
          expect(slideEl.hasAttribute('inert')).toBe(true);
          expect(slideEl.getAttribute('aria-hidden')).toBe('true');
          expect(slideEl.className).toContain('opacity-0');
          expect(img?.getAttribute('loading')).toBe('lazy');
          expect(img?.getAttribute('fetchpriority')).toBe('low');
          expect(img?.getAttribute('decoding')).toBe('async');
        }
      });

      // Contador monoespaçado e legenda documental do slide 0
      const counter = carouselRegion.querySelector('[data-carousel-counter]');
      expect(counter?.textContent?.trim()).toBe('01 / 05');

      const caption = carouselRegion.querySelector('[data-carousel-caption]');
      expect(caption?.textContent).toContain('4ª Edição (2020)');
      expect(caption?.textContent).toContain('Celebração das Crews na 4ª Edição');

      // Controles semânticos sempre visíveis com alvo tátil >= 48px (min-h-12 min-w-12) e borda de alto contraste
      const toggleBtn = getByRole('button', {
        name: /Pausar apresentação automática de fotos/i,
      });
      const prevBtn = getByRole('button', { name: /Foto anterior/i });
      const nextBtn = getByRole('button', { name: /Próxima foto/i });
      const dotsGroup = getByRole('group', {
        name: /Selecionar foto do carrossel/i,
      });
      const dots = Array.from(
        dotsGroup.querySelectorAll<HTMLButtonElement>('[data-carousel-dot]')
      );

      expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
      expect(toggleBtn.className).toContain('border-poeira/40');
      expect(prevBtn.className).toContain('border-poeira/40');
      expect(nextBtn.className).toContain('border-poeira/40');
      expect(dots).toHaveLength(5);
      expect(dots[0].getAttribute('aria-current')).toBe('true');
      for (const dot of dots.slice(1)) {
        expect(dot.hasAttribute('aria-current')).toBe(false);
      }

      // Todos os <button> no Hero são controles do carrossel com type="button" e alvo >= 48px × 48px
      const allButtons = Array.from(container.querySelectorAll('button'));
      expect(allButtons).toHaveLength(8); // Pause + Prev + Next + 5 dots
      expect([toggleBtn, prevBtn, nextBtn, ...dots]).toHaveLength(8);
      for (const btn of allButtons) {
        expect(btn.getAttribute('type')).toBe('button');
        expect(btn.hasAttribute('data-hero-carousel-control')).toBe(true);
        expect(btn.className).toContain('min-h-12');
        expect(btn.className).toContain('min-w-12');
      }

      // CTA secundário aponta para Modalidades (/modalidades)
      const secondaryCta = getByRole('link', { name: /^Modalidades$/i });
      expect(secondaryCta.getAttribute('href')).toBe('/modalidades');

      // Invariantes: zero botões dentro de <a>, zero style inline, zero bg-lambe, overflow-x-clip
      expect(container.querySelectorAll('a button')).toHaveLength(0);
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
      expect(container.innerHTML).not.toContain('bg-lambe');
      expect(container.querySelector('section')?.className).toContain('overflow-x-clip');
    } finally {
      await cleanup();
    }
  });

  it('degrada graciosamente quando recebe apenas 1 item em slides[] (sem controles nem role carousel)', async () => {
    const gallery = await getRealHeroGallery();
    const singleSlide = resolveHeroSlides(gallery).slice(0, 1);

    const { container, cleanup } = await renderAstro(HeroSection, {
      props: {
        status: EVENT_STATUS,
        slides: singleSlide,
      },
    });

    try {
      expect(container.querySelector('[aria-roledescription="carousel"]')).toBeNull();
      expect(container.querySelectorAll('button')).toHaveLength(0);
      expect(container.querySelectorAll('img')).toHaveLength(1);
      expect(container.querySelector('img')?.getAttribute('loading')).toBe('eager');
      expect(container.querySelector('img')?.getAttribute('fetchpriority')).toBe('high');
    } finally {
      await cleanup();
    }
  });

  it('resolveHeroSlides faz fallback seguro quando faltam IDs curados na galeria (R1)', async () => {
    const gallery = await getRealHeroGallery();

    // Remove 1 ID curado -> retorna os 4 restantes na ordem esperada
    const partialGallery = gallery.filter(
      (item) => item.id !== '2018-freestep-premiados-quadra'
    );
    const partialSlides = resolveHeroSlides(partialGallery);
    expect(partialSlides).toHaveLength(4);
    expect(partialSlides[0].id).toBe('2020-rap-celebracao-noturna');

    // Remove todos os 5 IDs curados -> faz fallback seguro para 1 foto real da galeria
    const nonCuratedGallery = gallery.filter(
      (item) =>
        ![
          '2020-rap-celebracao-noturna',
          '2019-premiados-terceira-edicao',
          '2018-freestep-premiados-quadra',
          '2017-evento-quadra-coberta-01',
          '2017-evento-piso-quadra',
        ].includes(item.id)
    );
    const fallbackSlides = resolveHeroSlides(nonCuratedGallery);
    expect(fallbackSlides).toHaveLength(1);
    expect(fallbackSlides[0].image).toBeDefined();

    // Galeria vazia -> retorna array vazio sem lançar exceção
    expect(resolveHeroSlides([])).toEqual([]);
  });
});
