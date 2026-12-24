import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import AcervoIndexPage from '../index.astro';

const mediaComponentsDir = path.resolve(__dirname, '../../../components/media');
const acervoPagesDir = path.resolve(__dirname, '..');

describe('SPEC 06 & SPEC 08 — T4 & T5: Página /acervo (Arquivo Vivo Completo)', () => {
  it('renderiza todos os 59 registros (45 fotos + 14 vídeos) ordenados por edição descendente, filtros acessíveis, MediaLightbox e ZERO <video> no HTML inicial', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(AcervoIndexPage, {
        request: new Request('https://encontroculturalob.com.br/acervo'),
      });

    try {
      // BaseLayout + pt-BR + único <h1>
      expect(document.documentElement.lang).toBe('pt-BR');
      const main = getByRole('main');
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/Hist[oó]ria/i);
      expect(h1s[0].textContent).toMatch(/Arquivo Vivo/i);

      // SPEC 10 (R3): Barra sticky de salto rápido com os 5 marcos cronológicos (>= 48px)
      const timelineNav = within(main).getByRole('navigation', {
        name: /Linha do tempo das edi[cç][oõ]es do ECOB/i,
      });
      expect(timelineNav.className).toContain('overflow-x-auto');
      expect(timelineNav.className).toContain('snap-x');
      expect(timelineNav.className).toContain('snap-mandatory');

      const timelineAnchorLinks = within(timelineNav).getAllByRole('link');
      expect(timelineAnchorLinks).toHaveLength(5);
      expect(timelineAnchorLinks.map((a) => a.getAttribute('href'))).toEqual([
        '#capitulo-2017',
        '#capitulo-2018',
        '#capitulo-2019',
        '#capitulo-2020',
        '#capitulo-proxima-edicao',
      ]);
      expect(timelineAnchorLinks.map((a) => a.textContent?.trim())).toEqual([
        '2017',
        '2018',
        '2019',
        '2020',
        'Próxima Edição',
      ]);
      for (const anchor of timelineAnchorLinks) {
        expect(anchor.className).toContain('min-h-12');
        expect(anchor.className).toContain('whitespace-nowrap');
      }

      // SPEC 10 (R4, I2): Linha do tempo renderiza exatamente os 5 capítulos em ordem cronológica
      const timelineChapters = Array.from(
        main.querySelectorAll<HTMLElement>('[data-timeline-chapter]')
      );
      expect(timelineChapters).toHaveLength(5);
      expect(timelineChapters.map((el) => el.dataset.timelineChapter)).toEqual([
        '2017',
        '2018',
        '2019',
        '2020',
        'proxima-edicao',
      ]);

      // SPEC 10 & SPEC 12 (R4, R5): Seção #galeria-completa preserva 100% intactos os 59 registros com scroll-mt-40 e pb-12 sm:pb-16
      const gallerySection = main.querySelector<HTMLElement>('#galeria-completa');
      expect(gallerySection).not.toBeNull();
      expect(gallerySection?.className).toContain('scroll-mt-40');
      expect(gallerySection?.className).toContain('pb-12');
      expect(gallerySection?.className).toContain('sm:pb-16');

      // I4: Exatamente 59 registros (45 fotos + 14 vídeos)
      const items = Array.from(main.querySelectorAll<HTMLElement>('[data-archive-item]'));
      expect(items).toHaveLength(59);
      for (const itemEl of items) {
        expect(itemEl.className).toContain('scroll-mt-40');
        expect(itemEl.className).toContain('min-w-0');
      }

      const photos = items.filter((el) => el.dataset.type === 'image');
      const videos = items.filter((el) => el.dataset.type === 'video');
      expect(photos).toHaveLength(45);
      expect(videos).toHaveLength(14);

      // R1: Ordenação decrescente por edição (2020 -> 2019 -> 2018 -> 2017)
      const yearsSequence = items.map((el) => Number(el.dataset.year));
      const sortedDesc = [...yearsSequence].sort((a, b) => b - a);
      expect(yearsSequence).toEqual(sortedDesc);
      expect(yearsSequence[0]).toBe(2020);
      expect(yearsSequence[yearsSequence.length - 1]).toBe(2017);

      // R1 & R3: ArchiveFilters com chips por Ano, Tipo e Tema/Modalidade em barra horizontal mobile-first (>= 48px) e padding lateral no mobile
      const filtersRoot = main.querySelector<HTMLElement>('[data-archive-filters]');
      expect(filtersRoot).not.toBeNull();
      expect(filtersRoot?.className).toContain('px-3.5');

      const chipStrips = Array.from(
        filtersRoot?.querySelectorAll('[data-filter-strip]') ?? []
      );
      expect(chipStrips.length).toBeGreaterThanOrEqual(3);
      for (const strip of chipStrips) {
        expect(strip.className).toContain('overflow-x-auto');
        expect(strip.className).toContain('snap-x');
        expect(strip.className).toContain('snap-mandatory');
      }

      const yearValues = Array.from(
        main.querySelectorAll<HTMLButtonElement>('[data-filter-group="year"]')
      ).map((btn) => btn.dataset.filterValue);
      expect(yearValues).toEqual(['all', '2020', '2019', '2018', '2017']);

      const typeValues = Array.from(
        main.querySelectorAll<HTMLButtonElement>('[data-filter-group="type"]')
      ).map((btn) => btn.dataset.filterValue);
      expect(typeValues).toEqual(['all', 'image', 'video']);

      const tagValues = Array.from(
        main.querySelectorAll<HTMLButtonElement>('[data-filter-group="tag"]')
      ).map((btn) => btn.dataset.filterValue);
      expect(tagValues).toEqual([
        'all',
        'breaking',
        '1vs1',
        '2vs2',
        'kids',
        'cypher',
        'free-step',
      ]);

      const freeStepChip = main.querySelector<HTMLButtonElement>(
        '[data-filter-group="tag"][data-filter-value="free-step"]'
      );
      expect(freeStepChip?.textContent?.trim()).toBe('Free Step');

      const allFilterButtons = Array.from(
        main.querySelectorAll<HTMLButtonElement>('[data-filter-group]')
      );
      for (const btn of allFilterButtons) {
        expect(btn.className).toContain('min-h-12');
        expect(btn.className).toContain('border-poeira/35');
        expect(['true', 'false']).toContain(btn.getAttribute('aria-pressed'));
      }

      // Contador acessível aria-live="polite" + estado vazio com [&:not([hidden])]:flex e botão "Limpar filtros"
      const counter = main.querySelector('[data-archive-count]');
      expect(counter?.getAttribute('aria-live')).toBe('polite');
      expect(counter?.textContent?.trim()).toBe('Exibindo 59 de 59 registros');

      const emptyState = main.querySelector<HTMLElement>('[data-archive-empty]');
      expect(emptyState).not.toBeNull();
      expect(emptyState?.className).toContain('[&:not([hidden])]:flex');
      expect(emptyState?.textContent).toContain('Limpar filtros');

      // SPEC 08 (R4, R5): Fotos limpas com <picture>, loading="lazy", decoding="async", sem gradiente escuro cobrindo a foto e sem data-* duplicado no botão
      for (const photoCard of photos) {
        expect(photoCard.querySelector('picture')).not.toBeNull();
        const img = photoCard.querySelector('img');
        expect(img).not.toBeNull();
        expect(img?.getAttribute('loading')).toBe('lazy');
        expect(img?.getAttribute('decoding')).toBe('async');
        expect(img?.className).toContain('object-cover');
        expect(img?.className).toMatch(/\bobject-(center|top)\b/);
        expect(photoCard.dataset.lightboxSrc?.length).toBeGreaterThan(0);

        const triggerBtn = photoCard.querySelector<HTMLButtonElement>(
          'button[data-lightbox-trigger]'
        );
        expect(triggerBtn).not.toBeNull();
        // Metadados separados abaixo da imagem, sem véu escuro sobre a fotografia
        expect(triggerBtn?.innerHTML).not.toContain('bg-gradient-to-t');
        // Enxugamento DOM: sem duplicar data-lightbox-src e data-media-id já presentes no <article>
        expect(triggerBtn?.hasAttribute('data-lightbox-src')).toBe(false);
        expect(triggerBtn?.hasAttribute('data-media-id')).toBe(false);
      }

      // SPEC 08 (R6c / I7): 100% Dark Street — ZERO bg-lambe
      expect(html).not.toContain('bg-lambe');

      // R4: Vídeos usam VideoFacade em modo botão (sem href) e ZERO <video> no HTML inicial
      const videoFacadeButtons = main.querySelectorAll<HTMLButtonElement>(
        'button[data-video-facade]'
      );
      expect(videoFacadeButtons).toHaveLength(14);

      // I1: ZERO tags <video> ou <video src="..."> no HTML estático inicial
      expect(document.querySelectorAll('video')).toHaveLength(0);
      expect(html.toLowerCase()).not.toContain('<video');

      // R5 & SPEC 12: MediaLightbox <dialog aria-modal="true" aria-labelledby="..."> com live region e toast bottom-20 sempre montado
      const lightbox = document.querySelector<HTMLDialogElement>('[data-media-lightbox]');
      expect(lightbox).not.toBeNull();
      expect(lightbox?.tagName.toLowerCase()).toBe('dialog');
      expect(lightbox?.getAttribute('aria-modal')).toBe('true');
      expect(lightbox?.getAttribute('aria-labelledby')).toBeTruthy();

      const liveRegion = lightbox?.querySelector('[data-lightbox-live][role="status"]');
      expect(liveRegion).not.toBeNull();
      expect(liveRegion?.getAttribute('aria-live')).toBe('polite');

      const toast = lightbox?.querySelector<HTMLElement>('[data-lightbox-toast][role="status"]');
      expect(toast).not.toBeNull();
      expect(toast?.hasAttribute('hidden')).toBe(false);
      expect(toast?.className).toContain('bottom-20');
      expect(toast?.className).not.toMatch(/(^|\s)hidden(\s|$)/);

      const instagramLink = lightbox?.querySelector<HTMLAnchorElement>('[data-lightbox-instagram]');
      expect(instagramLink).not.toBeNull();
      expect(instagramLink?.className).not.toContain('inline-flex');
      expect(instagramLink?.textContent).toContain('(abre em nova aba)');

      const counterBadge = lightbox?.querySelector<HTMLElement>('[data-lightbox-counter]');
      expect(counterBadge?.className).toContain('whitespace-nowrap');

      // SPEC 12 (R1): ao menos fotos grandes (> 1200w) emitem data-lightbox-srcset 1080w + 2048w
      const itemsWithSrcset = photos.filter((el) => Boolean(el.dataset.lightboxSrcset));
      expect(itemsWithSrcset.length).toBeGreaterThan(0);
      for (const el of itemsWithSrcset) {
        expect(el.dataset.lightboxSrcset).toContain('1080w');
      }

      // Links para as 4 páginas dedicadas /acervo/[year]
      const editionLinks = Array.from(within(main).getAllByRole('link')).map((a) =>
        a.getAttribute('href')
      );
      expect(editionLinks).toContain('/acervo/2017');
      expect(editionLinks).toContain('/acervo/2018');
      expect(editionLinks).toContain('/acervo/2019');
      expect(editionLinks).toContain('/acervo/2020');

      // Zero style inline e zero dados fictícios
      expect(document.querySelectorAll('[style]')).toHaveLength(0);
      expect(hasForbiddenContent(html)).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('mantém zero cores hex hardcoded e zero atributo style inline nos componentes de mídia e páginas /acervo', () => {
    const astroFiles = [
      path.join(acervoPagesDir, 'index.astro'),
      path.join(acervoPagesDir, '[year].astro'),
      path.join(mediaComponentsDir, 'ArchiveFilters.astro'),
      path.join(mediaComponentsDir, 'ArchiveGrid.astro'),
      path.join(mediaComponentsDir, 'HistoryTimeline.astro'),
      path.join(mediaComponentsDir, 'MediaLightbox.astro'),
    ];

    for (const filePath of astroFiles) {
      expect(fs.existsSync(filePath), `Arquivo ausente: ${filePath}`).toBe(true);
      const source = fs.readFileSync(filePath, 'utf-8');
      const name = path.basename(filePath);
      expect(source, `Cor hex hardcoded em ${name}`).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(source, `Atributo style inline em ${name}`).not.toMatch(/\bstyle\s*=/i);
      expect(source, `Uso proibido de bg-lambe em ${name}`).not.toContain('bg-lambe');
    }

    const archiveGridSource = fs.readFileSync(
      path.join(mediaComponentsDir, 'ArchiveGrid.astro'),
      'utf-8'
    );
    expect(archiveGridSource).toContain('fallbackFormat="webp"');
    expect(archiveGridSource).toContain('motion-safe:group-hover:scale-[1.03]');
    expect(archiveGridSource).not.toMatch(/(?<!motion-safe:)group-hover:scale-/);
  });
});
