import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import Page2020 from '../2020.astro';

const PAGE_URL = 'https://encontroculturalob.com.br/historia/2020';
const SOURCE_PATH = resolve(import.meta.dirname, '../2020.astro');

describe('SPEC 17 — História Completa da 4ª Edição (2020)', () => {
  it('renderiza exatamente 1 <h1>, metadados oficiais, data 04 de janeiro de 2020, lema e DJ Pytter', async () => {
    const { getAllByRole, getByRole, container, html, cleanup } =
      await renderAstro(Page2020, {
        request: new Request(PAGE_URL),
      });

    try {
      expect(
        container.ownerDocument.documentElement.getAttribute(
          'data-edition-theme'
        )
      ).toBe('2020');
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent?.trim()).toBe(
        '4º Encontro Cultural de Ouro Branco'
      );

      expect(html).toContain('04 de janeiro de 2020');
      expect(html).toContain(
        'Quadra Poliesportiva de Ouro Branco e Praça — Ouro Branco, AL'
      );
      expect(html).toContain(
        'Arte e Cultura na Kebrada de Ouro Branco Alagoas'
      );
      expect(html).toContain('DJ Pytter');
      expect(html).toContain(
        'O Free Step saiu de cena, mas a cultura Hip Hop floresceu — com DJ Pytter no comando, as conexões estavam mais fortes'
      );

      const shareButton = getByRole('button', { name: /Compartilhar edi[cç][aã]o/i });
      expect(shareButton).toBeTruthy();

      const canonical = container.ownerDocument.querySelector(
        'link[rel="canonical"]'
      );
      expect(canonical?.getAttribute('href')).toBe(PAGE_URL);

      const ogImage = container.ownerDocument.querySelector(
        'meta[property="og:image"]'
      );
      const ogImageContent = ogImage?.getAttribute('content') ?? '';
      expect(ogImageContent.length).toBeGreaterThan(0);
      expect(ogImageContent).not.toMatch(/\.svg(\?|$)/i);
    } finally {
      await cleanup();
    }
  });

  it('renderiza os 3 momentos cronológicos na ordem oficial (Manhã, Tarde, Encerramento na Praça) com 1 foto cada e zero vídeos embutidos', async () => {
    const { container, cleanup } = await renderAstro(Page2020, {
      request: new Request(PAGE_URL),
    });

    try {
      const historiaSection = container.querySelector('#historia');
      expect(historiaSection).not.toBeNull();
      const chapters = historiaSection!.querySelectorAll('[data-story-chapter]');
      expect(chapters).toHaveLength(3);

      const morning = chapters[0].textContent ?? '';
      expect(morning).toMatch(/Manh[ãa]/i);
      expect(morning).toMatch(/showcases/i);
      expect(morning).toContain('FitDance');
      expect(morning).toContain('Isadora Mendes');
      expect(morning).toContain('Breaking');
      expect(morning).toContain('RafaBreak');
      expect(
        chapters[0].querySelectorAll('[data-story-media][data-type="image"]')
      ).toHaveLength(1);

      const afternoon = chapters[1].textContent ?? '';
      expect(afternoon).toMatch(/Tarde/i);
      expect(afternoon).toContain('DJ Pytter');
      expect(afternoon).toMatch(/Breaking\s*1vs1/i);
      expect(afternoon).toMatch(/2vs2/i);
      expect(afternoon).toContain('All Style Dance');
      expect(afternoon).toMatch(/batalhas de rima/i);
      expect(afternoon).toContain("Cypher de MC's");
      expect(
        chapters[1].querySelectorAll('[data-story-media][data-type="image"]')
      ).toHaveLength(1);

      const closing = chapters[2].textContent ?? '';
      expect(closing).toMatch(/Pra[çc]a/i);
      expect(closing).toContain('Rap');
      expect(closing).toContain('All Style');
      expect(closing).toContain('Breaking');
      expect(
        chapters[2].querySelectorAll('[data-story-media][data-type="image"]')
      ).toHaveLength(1);

      expect(
        historiaSection!.querySelectorAll('[data-story-media][data-type="image"]')
      ).toHaveLength(3);
      expect(
        historiaSection!.querySelectorAll('button[data-video-facade]')
      ).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('renderiza o Pódio Oficial (#podio) com as 3 modalidades completas', async () => {
    const { container, cleanup } = await renderAstro(Page2020, {
      request: new Request(PAGE_URL),
    });

    try {
      const podium = container.querySelector('#podio');
      expect(podium).not.toBeNull();
      const podiumText = podium?.textContent ?? '';

      expect(podiumText).toContain('Breaking 1vs1');
      expect(podiumText).toContain('Bboy RafaBreak');
      expect(podiumText).toContain('Bboy Borracha');
      expect(podiumText).toContain('Bboy Black');

      expect(podiumText).toContain('Breaking 2vs2');
      expect(podiumText).toContain('Bboy Caranguejo & Bboy Dinoloko (Aílon Silva)');
      expect(podiumText).toContain('Bboy Chaverico & Bboy Junior GS');
      expect(podiumText).toContain('Bboy Ciel & Bboy Vertin');

      expect(podiumText).toContain('All Style Dance');
      expect(podiumText).toContain('Vertin');
      expect(podiumText).toContain('Jonas Loopers');
      expect(podiumText).toContain('Bboy Garça');
    } finally {
      await cleanup();
    }
  });

  it('renderiza Cartaz & Programação (#cartaz) com os 2 pôsteres, 9 horários (08h00–17h00), DJ Pytter, apoio e jurados corrigidos sem Alfinete/Dinho DB', async () => {
    const { container, html, cleanup } = await renderAstro(Page2020, {
      request: new Request(PAGE_URL),
    });

    try {
      const posterSection = container.querySelector('#cartaz');
      expect(posterSection).not.toBeNull();
      const posterText = posterSection?.textContent ?? '';
      const posterHtml = posterSection?.innerHTML ?? '';

      const posters = posterSection?.querySelectorAll('[data-story-media]');
      expect(posters).toHaveLength(2);
      expect(posterHtml).toMatch(/cartaz-2020/i);
      expect(posterHtml).toMatch(/programacao-2020/i);
      expect(posterHtml).toContain('https://www.instagram.com/p/B5AWis8BbKE/');
      expect(posterHtml).toContain('https://www.instagram.com/p/B5EioIqBsDQ/');

      const expectedTimes = [
        '08h00',
        '09h00 às 10h00',
        '11h00 às 12h00',
        '12h00',
        '13h00',
        '13h30',
        '14h30',
        '15h00 às 16h00',
        '16h00 às 17h00',
      ];
      for (const slot of expectedTimes) {
        expect(posterText).toContain(slot);
      }

      expect(posterText).toContain('Football Freestyle');
      expect(posterText).toContain('Os Loopers');
      expect(posterText).toContain("Tripulação D'Browns");
      expect(posterText).toContain('Ouro Free Dancers');
      expect(posterText).toContain('DJ Pytter');
      expect(posterText).toContain('Prefeitura Municipal de Ouro Branco');
      expect(posterText).toContain('Junior GS');
      expect(posterText).toContain('RafaBreak');
      expect(posterText).toContain('Chaverico');
      expect(posterText).toContain('Borracha');

      expect(html).not.toMatch(/alfinete|dinho\s*db/i);
    } finally {
      await cleanup();
    }
  });

  it('exibe #fotos com 71 fotos e #videos com 9 vídeos (Workshop, Jurado, Breaking 1vs1/2vs2, Rap), sem filtros/tags e sem Capítulo 0X', async () => {
    const { container, html, cleanup } = await renderAstro(Page2020, {
      request: new Request(PAGE_URL),
    });

    try {
      expect(html).not.toMatch(/Cap[ií]tulo\s+0\d/i);
      expect(container.querySelector('[data-archive-filters]')).toBeNull();
      expect(container.querySelector('[data-filter-group="type"]')).toBeNull();
      expect(container.querySelector('[data-filter-group="tag"]')).toBeNull();

      const fotosSection = container.querySelector('#fotos');
      const videosSection = container.querySelector('#videos');
      expect(fotosSection).not.toBeNull();
      expect(videosSection).not.toBeNull();

      expect(
        fotosSection?.querySelectorAll('[data-archive-item][data-type="image"]')
      ).toHaveLength(71);
      const videoItems = videosSection?.querySelectorAll(
        '[data-archive-item][data-type="video"]'
      );
      expect(videoItems).toHaveLength(9);

      const videosText = videosSection?.textContent ?? '';
      expect(videosText).toContain('Workshop');
      expect(videosText).toContain('Jurado');
      expect(videosText).toContain('Breaking 1vs1');
      expect(videosText).toContain('Breaking 2vs2');
      expect(videosText).toContain('Rap');

      const quickNav = container.querySelector(
        'nav[aria-label="Atalhos desta edição"]'
      );
      expect(quickNav?.querySelector('a[href="#historia"]')).not.toBeNull();
      expect(quickNav?.querySelector('a[href="#podio"]')).not.toBeNull();
      expect(quickNav?.querySelector('a[href="#cartaz"]')).not.toBeNull();
      expect(quickNav?.querySelector('a[href="#fotos"]')).not.toBeNull();
      expect(quickNav?.querySelector('a[href="#videos"]')).not.toBeNull();
      expect(quickNav?.querySelector('a[href="#galeria"]')).toBeNull();

      expect(container.querySelector('a[href="/historia/2019"]')).not.toBeNull();
      expect(
        container.querySelector('a[href="/historia/proxima-edicao"]')
      ).toBeNull();
      expect(container.querySelector('a[href="/"]')).not.toBeNull();

      const ids = Array.from(container.querySelectorAll('[id]')).map(
        (el) => el.id
      );
      expect(new Set(ids).size).toBe(ids.length);
    } finally {
      await cleanup();
    }
  });

  it('respeita invariantes de performance 4G e estética Dark Street sem bg-lambe, style= inline ou cores hex hardcoded', async () => {
    const { container, html, cleanup } = await renderAstro(Page2020, {
      request: new Request(PAGE_URL),
    });

    try {
      expect(container.querySelectorAll('video')).toHaveLength(0);
      expect(container.querySelectorAll('iframe')).toHaveLength(0);
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
      expect(html).not.toContain('bg-lambe');

      const source = readFileSync(SOURCE_PATH, 'utf-8');
      expect(source).not.toMatch(/alfinete|dinho\s*db/i);
      expect(source).not.toContain('bg-lambe');
      expect(source).not.toMatch(/\bstyle\s*=/i);
      expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(source).not.toMatch(/<video\b/i);
      expect(source).not.toMatch(/<iframe\b/i);
    } finally {
      await cleanup();
    }
  });
});
