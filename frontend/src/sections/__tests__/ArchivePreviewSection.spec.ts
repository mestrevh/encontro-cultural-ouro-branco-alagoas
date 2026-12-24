import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { getCollection } from 'astro:content';
import { renderAstro } from '@/test/render-astro';
import ArchivePreviewSection from '../ArchivePreviewSection.astro';

describe('SPEC 05 — T5: ArchivePreviewSection (R1, R2, R3, I3, I4)', () => {
  it('renderiza destaques mistos (fotos + vídeo via VideoFacade), pills para 2017–2020 e CTA para /acervo', async () => {
    const gallery = (await getCollection('gallery')).map((entry) => entry.data);
    const photos = gallery.filter((item) => item.type === 'image' && item.featured).slice(0, 4);
    const videos = gallery.filter((item) => item.type === 'video' && item.featured).slice(0, 2);
    const curated = [...photos, ...videos];

    const { getByRole, container, html, cleanup } = await renderAstro(
      ArchivePreviewSection,
      {
        props: {
          items: curated,
          totalRecords: gallery.length,
        },
      }
    );

    try {
      const heading = getByRole('heading', { level: 2 });
      expect(heading.textContent).toMatch(/arquivo vivo/i);

      const yearNav = getByRole('navigation', {
        name: /acessar edi[cç][oõ]es do acervo por ano/i,
      });

      for (const year of [2017, 2018, 2019, 2020]) {
        const yearLink = within(yearNav).getByRole('link', {
          name: new RegExp(String(year)),
        });
        expect(yearLink.getAttribute('href')).toBe(`/acervo/${year}`);
        expect(yearLink.className).toMatch(/\bmin-h-(11|12)\b/);
      }

      const archiveCta = getByRole('link', {
        name: /Explorar todo o Arquivo Vivo \(59 registros\)/i,
      });
      expect(archiveCta.getAttribute('href')).toBe('/acervo');
      expect(archiveCta.className).toContain('w-full');
      expect(archiveCta.className).toContain('sm:w-auto');

      // Pelo menos 1 VideoFacade e ZERO <video> no HTML inicial
      const videoFacades = container.querySelectorAll('[data-video-facade]');
      expect(videoFacades.length).toBeGreaterThanOrEqual(1);
      expect(container.querySelector('video')).toBeNull();
      expect(html.toLowerCase()).not.toContain('<video');

      // Todas as imagens abaixo da dobra com lazy + async e fotografia limpa (sem gradiente escuro cobrindo a foto)
      const images = container.querySelectorAll('img');
      expect(images.length).toBe(curated.length);
      for (const img of images) {
        expect(img.getAttribute('loading')).toBe('lazy');
        expect(img.getAttribute('decoding')).toBe('async');
      }

      expect(html).not.toContain('from-asfalto/95');
      expect(html).not.toContain('bg-lambe');
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });
});
