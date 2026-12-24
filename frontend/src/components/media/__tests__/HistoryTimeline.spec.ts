import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getCollection } from 'astro:content';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { EVENT_STATUS, type EventStatus } from '@/data/event-status';
import { buildHistoryTimeline } from '@/data/history-timeline';
import HistoryTimeline from '../HistoryTimeline.astro';

const historyTimelineSourcePath = path.resolve(
  __dirname,
  '../HistoryTimeline.astro'
);

describe('SPEC 10 — T3: HistoryTimeline.astro (R3, R4, I2, I4, I5)', () => {
  it('renderiza os 5 capítulos ordenados (#capitulo-2017..#capitulo-proxima-edicao) com links /acervo/<ano>, fotos HD otimizadas, alvos >= 48px e destaque Próxima Edição', async () => {
    const editions = (await getCollection('editions')).map((entry) => entry.data);
    const chapters = buildHistoryTimeline(editions, EVENT_STATUS);

    const { container, html, cleanup } = await renderAstro(HistoryTimeline, {
      props: { chapters },
    });

    try {
      const items = Array.from(
        container.querySelectorAll<HTMLLIElement>('[data-timeline-chapter]')
      );
      expect(items).toHaveLength(5);

      expect(items.map((el) => el.id)).toEqual([
        'capitulo-2017',
        'capitulo-2018',
        'capitulo-2019',
        'capitulo-2020',
        'capitulo-proxima-edicao',
      ]);

      expect(items.map((el) => el.dataset.timelineChapter)).toEqual([
        '2017',
        '2018',
        '2019',
        '2020',
        'proxima-edicao',
      ]);

      // Cada capítulo histórico tem foto HD limpa (<picture> + scroll-mt-40), 1º eager/high e demais lazy, narrativa, nota expansível e link >= 48px para /acervo/<ano>
      const historicalItems = items.slice(0, 4);
      const expectedYears = [2017, 2018, 2019, 2020];
      historicalItems.forEach((itemEl, index) => {
        const year = expectedYears[index];
        expect(itemEl.className).toContain('scroll-mt-40');
        expect(itemEl.querySelector('picture')).not.toBeNull();
        const img = itemEl.querySelector('img');
        expect(img).not.toBeNull();
        if (index === 0) {
          expect(img?.getAttribute('loading')).toBe('eager');
          expect(img?.getAttribute('fetchpriority')).toBe('high');
        } else {
          expect(img?.getAttribute('loading')).toBe('lazy');
          expect(img?.getAttribute('fetchpriority')).toBeNull();
        }
        expect(img?.getAttribute('decoding')).toBe('async');

        // Nota editorial honesta de narrativa expansível (rascunho_base)
        const statusNote = itemEl.querySelector('[data-story-status="rascunho_base"]');
        expect(statusNote).not.toBeNull();
        expect(statusNote?.textContent).toMatch(/História em construção/i);

        const chapterLink = within(itemEl).getByRole('link', {
          name: new RegExp(`Explorar capítulo de ${year}`, 'i'),
        });
        expect(chapterLink.getAttribute('href')).toBe(`/historia/${year}`);
        expect(chapterLink.className).toContain('min-h-12');
      });

      // Capítulo 05 — Próxima Edição com scroll-mt-40, borda tracejada mandacaru e CTAs táteis para /programacao e /sobre
      const upcomingItem = items[4];
      expect(upcomingItem.className).toContain('scroll-mt-40');
      expect(upcomingItem.textContent).toMatch(/Próxima Edição/i);
      expect(upcomingItem.innerHTML).toContain('border-dashed');
      expect(upcomingItem.innerHTML).toContain('mandacaru');

      const upcomingLinks = within(upcomingItem).getAllByRole('link');
      const upcomingHrefs = upcomingLinks.map((a) => a.getAttribute('href'));
      expect(upcomingHrefs).toContain('/programacao');
      expect(upcomingHrefs).toContain('/sobre');
      for (const link of upcomingLinks) {
        expect(link.className).toContain('min-h-12');
      }

      // I4: 100% Dark Street, zero style inline, zero <video>
      expect(html).not.toContain('bg-lambe');
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
      expect(container.querySelectorAll('video')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('oculta a nota de rascunho quando storyStatus é historia_completa (E2) e exibe data + inscrição em edicao_anunciada', async () => {
    const editions = (await getCollection('editions')).map((entry) => ({
      ...entry.data,
      ...(entry.data.year === 2017
        ? {
            storyStatus: 'historia_completa' as const,
            storyParagraphs: [
              'Relato definitivo escrito pela organização sobre o 1º ECOB em Ouro Branco.',
              'Segundo parágrafo completo preservando a memória de 2017.',
            ],
          }
        : {}),
    }));

    const announcedStatus: EventStatus = {
      state: 'edicao_anunciada',
      badgeLabel: '5ª Edição Confirmada • Ouro Branco - AL',
      headline: '5º Encontro Cultural de Ouro Branco',
      subheadline: 'Nova edição confirmada em Ouro Branco - AL.',
      locationName: 'Quadra Central de Ouro Branco',
      cityState: 'Ouro Branco - AL',
      nextEditionNumber: 5,
      confirmedDateIso: '2026-11-15',
      registrationUrl: 'https://inscricoes.encontroculturalob.com.br',
      ctaPrimary: {
        label: 'Inscrever-se na 5ª Edição',
        href: 'https://inscricoes.encontroculturalob.com.br',
      },
    };

    const chapters = buildHistoryTimeline(editions, announcedStatus);
    const { container, cleanup } = await renderAstro(HistoryTimeline, {
      props: { chapters },
    });

    try {
      const chapter2017 = container.querySelector('#capitulo-2017');
      expect(chapter2017).not.toBeNull();
      expect(chapter2017?.textContent).toContain(
        'Relato definitivo escrito pela organização sobre o 1º ECOB em Ouro Branco.'
      );
      expect(
        chapter2017?.querySelector('[data-story-status="rascunho_base"]')
      ).toBeNull();

      const upcoming = container.querySelector('#capitulo-proxima-edicao');
      expect(upcoming).not.toBeNull();
      expect(upcoming?.textContent).toMatch(/15 de novembro de 2026/i);
      const registerLink = within(upcoming as HTMLElement).getByRole('link', {
        name: /Inscrever-se na 5ª Edição/i,
      });
      expect(registerLink.getAttribute('href')).toBe(
        'https://inscricoes.encontroculturalob.com.br'
      );
      expect(registerLink.getAttribute('target')).toBe('_blank');
      expect(registerLink.textContent).toContain('(abre em nova aba)');
      expect(registerLink.querySelector('.sr-only')?.textContent).toContain(
        'abre em nova aba'
      );
    } finally {
      await cleanup();
    }
  });

  it('mantém zero cores hex hardcoded, zero style inline, zero bg-lambe e usa IMAGE_PRESETS.cover + getResponsiveWidths (I4, I5)', () => {
    const source = fs.readFileSync(historyTimelineSourcePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
    expect(source).not.toContain('bg-lambe');
    expect(source).toContain('IMAGE_PRESETS.cover');
    expect(source).toContain('getResponsiveWidths');
  });
});
