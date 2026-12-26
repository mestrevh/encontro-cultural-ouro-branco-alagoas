import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getCollection } from 'astro:content';
import { renderAstro } from '@/test/render-astro';
import VideoFacade from '../VideoFacade.astro';

const videoFacadeSourcePath = path.resolve(__dirname, '../VideoFacade.astro');

describe('SPEC 05 — T2: VideoFacade Mobile-First (R2, I3, I4)', () => {
  it('renderiza link acessível com poster otimizado, selo VÍDEO, ícone Play decorativo e ZERO tag <video> quando recebe href', async () => {
    const gallery = await getCollection('gallery');
    const videoEntry = gallery.find((entry) => entry.data.type === 'video');
    expect(videoEntry).toBeDefined();

    const item = videoEntry!.data;
    expect(item.posterImage).toBeDefined();
    expect(item.videoSrc).toBeDefined();

    const { getByRole, getByAltText, getByText, container, html, cleanup } =
      await renderAstro(VideoFacade, {
        props: {
          id: item.id,
          videoSrc: item.videoSrc!,
          posterImage: item.posterImage!,
          title: item.title,
          alt: item.alt,
          year: item.year,
          aspect: '4/5',
          href: `/acervo/${item.year}#${item.id}`,
        },
      });

    try {
      const link = getByRole('link', {
        name: `Assistir vídeo: ${item.title}`,
      });
      expect(link.tagName.toLowerCase()).toBe('a');
      expect(link.getAttribute('href')).toBe(`/acervo/${item.year}#${item.id}`);
      expect(link.getAttribute('data-video-facade')).not.toBeNull();
      expect(link.getAttribute('data-media-id')).toBe(item.id);
      expect(link.getAttribute('data-video-src')).toBe(item.videoSrc);
      expect(link.querySelector('button')).toBeNull();

      const img = getByAltText(item.alt);
      expect(img.tagName.toLowerCase()).toBe('img');
      expect(img.getAttribute('loading')).toBe('lazy');
      expect(img.getAttribute('decoding')).toBe('async');
      expect(container.querySelector('picture')).not.toBeNull();

      expect(getByText(/v[ií]deo/i)).toBeTruthy();
      expect(getByText(String(item.year))).toBeTruthy();

      const playIcon = link.querySelector('svg[aria-hidden="true"]');
      expect(playIcon).not.toBeNull();

      // SPEC 08 (R4): poster limpo sem véu escuro from-asfalto/95 esmagando a imagem
      expect(html).not.toContain('from-asfalto/95');

      // Invariante I3: NUNCA emitir tag <video> no HTML inicial
      expect(container.querySelector('video')).toBeNull();
      expect(html.toLowerCase()).not.toContain('<video');

      // Invariante I4: zero CSS inline
      expect(container.querySelectorAll('[style]').length).toBe(0);
    } finally {
      await cleanup();
    }
  });

  it('renderiza <button type="button"> pronto para Lightbox (SPEC 06) quando href não é informado e mantém zero <video>', async () => {
    const gallery = await getCollection('gallery');
    const videoEntry = gallery.find((entry) => entry.data.type === 'video');
    expect(videoEntry).toBeDefined();
    const item = videoEntry!.data;

    const { getByRole, queryByRole, container, html, cleanup } =
      await renderAstro(VideoFacade, {
        props: {
          id: item.id,
          videoSrc: item.videoSrc!,
          posterImage: item.posterImage!,
          title: item.title,
          alt: item.alt,
          year: item.year,
          aspect: '16/9',
        },
      });

    try {
      const button = getByRole('button', {
        name: `Assistir vídeo: ${item.title}`,
      });
      expect(button.tagName.toLowerCase()).toBe('button');
      expect(button.getAttribute('type')).toBe('button');
      expect(button.getAttribute('data-video-facade')).not.toBeNull();
      expect(button.getAttribute('data-media-id')).toBe(item.id);
      expect(button.getAttribute('data-video-src')).toBe(item.videoSrc);
      expect(button.className).toContain('min-h-12');
      expect(queryByRole('link')).toBeNull();

      // SPEC 12 (R4): texto compacto "Assistir →" com whitespace-nowrap para evitar seta órfã em 360px
      expect(button.textContent).toContain('Assistir →');
      expect(button.textContent).not.toContain('Reproduzir vídeo');
      expect(button.innerHTML).toContain('whitespace-nowrap');

      expect(container.querySelector('video')).toBeNull();
      expect(html.toLowerCase()).not.toContain('<video');
    } finally {
      await cleanup();
    }
  });

  it('SPEC 12 (R1, R5): aceita prop opcional sizes, usa fallbackFormat="webp" e motion-safe no hover zoom', async () => {
    const gallery = await getCollection('gallery');
    const videoEntry = gallery.find((entry) => entry.data.type === 'video');
    expect(videoEntry).toBeDefined();
    const item = videoEntry!.data;

    const customSizes = '(max-width: 768px) 100vw, 560px';
    const { container, cleanup } = await renderAstro(VideoFacade, {
      props: {
        id: item.id,
        videoSrc: item.videoSrc!,
        posterImage: item.posterImage!,
        title: item.title,
        alt: item.alt,
        year: item.year,
        sizes: customSizes,
      },
    });

    try {
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      expect(img?.getAttribute('sizes')).toBe(customSizes);

      const source = fs.readFileSync(videoFacadeSourcePath, 'utf-8');
      expect(source).toContain('fallbackFormat="webp"');
      expect(source).toContain('motion-safe:group-hover:scale-[1.03]');
      expect(source).toContain('motion-safe:group-hover:scale-105');
      expect(source).not.toMatch(/(?<!motion-safe:)group-hover:scale-/);
    } finally {
      await cleanup();
    }
  });

  it('mantém zero cores hex hardcoded e zero atributo style inline no código-fonte', () => {
    const source = fs.readFileSync(videoFacadeSourcePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
  });
});
