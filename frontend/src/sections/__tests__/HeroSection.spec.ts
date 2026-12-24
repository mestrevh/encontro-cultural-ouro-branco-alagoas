import { describe, expect, it } from 'vitest';
import { getCollection } from 'astro:content';
import { renderAstro } from '@/test/render-astro';
import {
  EVENT_STATUS,
  validateEventStatus,
  type EventStatusEdicaoAnunciada,
} from '@/data/event-status';
import HeroSection from '../HeroSection.astro';

async function getRealHeroImage() {
  const gallery = await getCollection('gallery');
  const photo = gallery.find((entry) => entry.data.type === 'image' && entry.data.image);
  if (!photo || !photo.data.image) {
    throw new Error('Nenhuma foto real encontrada na coleção gallery.');
  }
  return {
    image: photo.data.image,
    alt: photo.data.alt,
  };
}

describe('SPEC 05 — T3: HeroSection Dinâmico & Mobile-First (R1, R3, R4, I1, I2, I4)', () => {
  it('renderiza estado honesto acervo_preparacao com único <h1>, imagem eager/high, badge e CTAs empilháveis', async () => {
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

      expect(getByText(EVENT_STATUS.badgeLabel)).toBeTruthy();
      expect(getByText(/Breaking, Free Step e Cultura Hip Hop/i)).toBeTruthy();

      const primaryCta = getByRole('link', {
        name: EVENT_STATUS.ctaPrimary.label,
      });
      expect(primaryCta.getAttribute('href')).toBe(EVENT_STATUS.ctaPrimary.href);
      expect(primaryCta.className).toContain('w-full');
      expect(primaryCta.className).toContain('sm:w-auto');
      expect(primaryCta.className).toContain('min-h-12');

      const secondaryCta = getByRole('link', { name: /batalhas/i });
      expect(secondaryCta.getAttribute('href')).toBe('/batalhas');
      expect(secondaryCta.className).toContain('w-full');
      expect(secondaryCta.className).toContain('sm:w-auto');
      expect(secondaryCta.className).toContain('min-h-12');

      const heroImg = getByAltText(heroMedia.alt);
      expect(heroImg.getAttribute('loading')).toBe('eager');
      expect(heroImg.getAttribute('fetchpriority')).toBe('high');
      expect(container.querySelector('picture')).not.toBeNull();

      // SPEC 08 (R4): fotografia limpa sem duplo overlay escuro sufocante (sem bg-asfalto/70)
      expect(container.innerHTML).not.toContain('bg-asfalto/70');
      expect(container.innerHTML).toContain('bg-gradient-to-t');
      expect(container.innerHTML).not.toContain('bg-lambe');

      // Zero botões mortos e zero style inline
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
