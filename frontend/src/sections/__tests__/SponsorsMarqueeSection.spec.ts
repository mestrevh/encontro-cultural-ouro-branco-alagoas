import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import { SPONSOR_SLOTS, type SponsorMarqueeItem } from '@/data/sponsors';
import emblemImg from '@/assets/media/proxima-edicao/perfil-instagram.jpg';
import SponsorsMarqueeSection from '../SponsorsMarqueeSection.astro';

const sectionSourcePath = path.resolve(
  __dirname,
  '../SponsorsMarqueeSection.astro'
);

describe('SPEC 21 & SPEC 22 — T1: SponsorsMarqueeSection (Apoiadores em Marquee + Botão Centralizado)', () => {
  it('renderiza section#apoiadores com título centralizado "Apoiadores", carrossel marquee e botão centralizado para @encontro_cultural_ob', async () => {
    const { getByRole, container, html, cleanup } = await renderAstro(
      SponsorsMarqueeSection,
      {
        props: { sponsors: SPONSOR_SLOTS },
      }
    );

    try {
      const section = container.querySelector('section#apoiadores');
      expect(section).not.toBeNull();
      expect(
        container.querySelector('[data-home-section="supporters-marquee"]')
      ).not.toBeNull();

      const heading = getByRole('heading', { level: 2 });
      expect(heading.textContent?.trim()).toBe('Apoiadores');
      expect(heading.className).toContain('text-center');

      // Sem eyebrow nem texto extra no cabeçalho
      expect(section?.textContent).not.toMatch(/Espa[çc]os Abertos para Anunciar/i);
      expect(section?.textContent).not.toMatch(/Coloque a logo da sua marca/i);

      const marquee = container.querySelector('[data-sponsors-marquee]');
      expect(marquee).not.toBeNull();
      expect(marquee?.getAttribute('aria-label')).toContain(
        'Encontro Cultural de Ouro Branco - Alagoas'
      );
      expect(html).not.toMatch(/\bECOB\b/);
      expect(marquee?.querySelector('.ecob-marquee-primary')).not.toBeNull();
      const duplicate = marquee?.querySelector('.ecob-marquee-duplicate');
      expect(duplicate).not.toBeNull();
      expect(duplicate?.getAttribute('aria-hidden')).toBe('true');

      expect(marquee?.textContent).toContain('Sua logo aqui');
      expect(marquee?.textContent).toContain('Apoio Master');

      const igLink = getByRole('link', {
        name: /Apoiar no @encontro_cultural_ob/i,
      });
      expect(igLink.getAttribute('href')).toBe(
        'https://www.instagram.com/encontro_cultural_ob/'
      );
      expect(igLink.getAttribute('target')).toBe('_blank');
      expect(igLink.getAttribute('rel')).toContain('noopener');
      expect(igLink.getAttribute('rel')).toContain('noreferrer');
      expect(igLink.textContent).toMatch(/\(abre em nova aba\)/i);
      expect(igLink.className).toContain('min-h-12');
      expect(igLink.parentElement?.className).toContain('justify-center');

      expect(html).not.toContain('bg-lambe');
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('renderiza <img> otimizada quando um apoiador possui logo cadastrada', async () => {
    const withLogo: readonly SponsorMarqueeItem[] = [
      {
        id: 'parceiro-ecob',
        name: 'ECOB Oficial',
        slotLabel: 'Parceiro',
        logo: emblemImg,
        logoAlt: 'Logo oficial do ECOB',
      },
    ];

    const { container, cleanup } = await renderAstro(SponsorsMarqueeSection, {
      props: { sponsors: withLogo },
    });

    try {
      const primaryTrack = container.querySelector('.ecob-marquee-primary');
      const img = primaryTrack?.querySelector('img');
      expect(img).not.toBeNull();
      expect(img?.getAttribute('alt')).toBe('Logo oficial do ECOB');
      expect(img?.getAttribute('loading')).toBe('lazy');
      expect(img?.getAttribute('decoding')).toBe('async');
    } finally {
      await cleanup();
    }
  });

  it('garante zero cores hex hardcoded, zero style inline e zero bg-lambe no fonte', () => {
    const source = fs.readFileSync(sectionSourcePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
    expect(source).not.toContain('bg-lambe');
  });
});