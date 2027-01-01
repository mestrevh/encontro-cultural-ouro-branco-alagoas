import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getCollection } from 'astro:content';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { buildHistoryTimeline } from '@/data/history-timeline';
import HistoryTimeline from '../HistoryTimeline.astro';

const historyTimelineSourcePath = path.resolve(
  __dirname,
  '../HistoryTimeline.astro'
);

describe('SPEC 10 & SPEC 20 — T4: HistoryTimeline.astro (4 Edições sem Próxima Edição)', () => {
  it('renderiza exatamente os 4 capítulos históricos (#capitulo-2017..#capitulo-2020) com links /historia/<ano>, imagens lazy e ZERO Próxima Edição', async () => {
    const editions = (await getCollection('editions')).map((entry) => entry.data);
    const chapters = buildHistoryTimeline(editions);

    const { container, html, cleanup } = await renderAstro(HistoryTimeline, {
      props: { chapters },
    });

    try {
      const items = Array.from(
        container.querySelectorAll<HTMLLIElement>('[data-timeline-chapter]')
      );
      expect(items).toHaveLength(4);

      expect(items.map((el) => el.id)).toEqual([
        'capitulo-2017',
        'capitulo-2018',
        'capitulo-2019',
        'capitulo-2020',
      ]);

      expect(items.map((el) => el.dataset.timelineChapter)).toEqual([
        '2017',
        '2018',
        '2019',
        '2020',
      ]);

      expect(container.textContent).not.toMatch(/Pr[oó]xima Edi[cç][aã]o/i);
      expect(container.textContent).not.toMatch(/Cap[ií]tulo\s+0\d/i);
      expect(container.querySelector('a[href="/historia/proxima-edicao"]')).toBeNull();

      const expectedYears = [2017, 2018, 2019, 2020];
      items.forEach((itemEl, index) => {
        const year = expectedYears[index];
        expect(itemEl.className).toContain('scroll-mt-40');
        expect(itemEl.querySelector('picture')).not.toBeNull();
        const img = itemEl.querySelector('img');
        expect(img).not.toBeNull();
        expect(img?.getAttribute('loading')).toBe('lazy');
        expect(img?.getAttribute('decoding')).toBe('async');

        const statusNote = itemEl.querySelector('[data-story-status="rascunho_base"]');
        expect(statusNote).toBeNull();

        const chapterLink = within(itemEl).getByRole('link', {
          name: new RegExp(`Ver edi[cç][aã]o de ${year}`, 'i'),
        });
        expect(chapterLink.getAttribute('href')).toBe(`/historia/${year}`);
        expect(chapterLink.className).toContain('min-h-12');
      });

      expect(html).not.toContain('bg-lambe');
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
      expect(container.querySelectorAll('video')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('mantém zero cores hex hardcoded, zero style inline, zero bg-lambe e usa IMAGE_PRESETS.cover + getResponsiveWidths', () => {
    const source = fs.readFileSync(historyTimelineSourcePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
    expect(source).not.toContain('bg-lambe');
    expect(source).toContain('IMAGE_PRESETS.cover');
    expect(source).toContain('getResponsiveWidths');
  });
});
