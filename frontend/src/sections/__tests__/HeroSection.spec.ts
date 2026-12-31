import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import {
  EVENT_STATUS,
  validateEventStatus,
  type EventStatusEdicaoAnunciada,
} from '@/data/event-status';
import HeroSection from '../HeroSection.astro';

describe('SPEC 20 & SPEC 22 — T2: HeroSection Centralizado da 5ª Edição (R3)', () => {
  it('renderiza Hero limpo com logo centralizada, título em 2 linhas (5ª Edição / Batalha de Ouro), 4 quadrados <dl>, CTAs, legenda "Uma Lenda Nunca Morre" e zero ECOB', async () => {
    const { getAllByRole, getByRole, container, html, cleanup } =
      await renderAstro(HeroSection, {
        props: {
          status: EVENT_STATUS,
        },
      });

    try {
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);

      // 2 linhas: 5ª Edição (branco/algodao), Batalha de Ouro (ouro)
      const lines = Array.from(h1s[0].querySelectorAll('span.block'));
      expect(lines.map((el) => el.textContent?.trim())).toEqual([
        '5ª Edição',
        'Batalha de Ouro',
      ]);
      expect(lines[0].className).toContain('text-algodao');
      expect(lines[1].className).toContain('text-ouro');
      expect(container.textContent).not.toMatch(/\bECOB\b/);

      // Removidos: retângulos/badges, menção a Aílon Silva e subheadline abaixo do H1
      expect(container.textContent).not.toMatch(/Em mem[oó]ria de A[ií]lon Silva/i);
      expect(container.textContent).not.toContain(EVENT_STATUS.subheadline);
      expect(container.textContent).not.toContain('5ª Edição • Batalha de Ouro');

      // Arte oficial e brasão centralizado
      const artworkImg = container.querySelector<HTMLImageElement>(
        'img[alt*="Uma Lenda Nunca Morre" i]'
      );
      expect(artworkImg).not.toBeNull();
      expect(artworkImg?.getAttribute('loading')).toBe('eager');
      expect(artworkImg?.getAttribute('fetchpriority')).toBe('high');
      expect(artworkImg?.getAttribute('decoding')).toBe('sync');

      const emblemImg = container.querySelector<HTMLImageElement>(
        'img[alt*="Brasão oficial" i]'
      );
      expect(emblemImg).not.toBeNull();

      // Legenda da imagem apenas "Uma Lenda Nunca Morre" e imagem no topo no mobile
      const figure = container.querySelector('figure');
      expect(figure?.className).toContain('order-first');
      expect(figure?.className).toContain('lg:order-2');
      const textCol = h1s[0].parentElement;
      expect(textCol?.className).toContain('order-2');
      expect(textCol?.className).toContain('lg:order-1');

      const figcaption = figure?.querySelector('figcaption');
      expect(figcaption?.textContent?.trim()).toBe('Uma Lenda Nunca Morre');

      // <dl> HTML5 válido com 4 quadrados (Data, Local, Entrada, Modalidades)
      const dlGroups = Array.from(container.querySelectorAll('dl > div'));
      expect(dlGroups).toHaveLength(4);
      for (const group of dlGroups) {
        const tags = Array.from(group.children).map((el) => el.tagName);
        expect(tags.every((t) => t === 'DT' || t === 'DD')).toBe(true);
      }
      expect(container.querySelector('time')).toBeNull();
      expect(container.textContent).toContain('Breaking 1vs1 & 2vs2');
      expect(container.textContent).toContain('Gratuita');

      // CTAs diretos
      const primaryCta = getByRole('link', {
        name: /^Programa[cç][aã]o$/i,
      });
      expect(primaryCta.getAttribute('href')).toBe('/programacao');
      expect(primaryCta.className).toContain('min-h-12');

      const historyCta = getByRole('link', { name: /Hist[oó]ria/i });
      expect(historyCta.getAttribute('href')).toBe('/historia');
      expect(historyCta.className).toContain('min-h-12');

      // Sem carrossel e sem botões mortos
      expect(container.querySelector('[aria-roledescription="carousel"]')).toBeNull();
      expect(container.querySelectorAll('button')).toHaveLength(0);
      expect(container.querySelectorAll('a button')).toHaveLength(0);
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
      expect(html).not.toContain('bg-lambe');
    } finally {
      await cleanup();
    }
  });

  it('reflete automaticamente o estado edicao_anunciada (data <time> e CTA de inscrição)', async () => {
    const announcedStatus = validateEventStatus({
      state: 'edicao_anunciada',
      nextEditionNumber: 5,
      confirmedDateIso: '2026-08-15',
      registrationUrl: 'https://inscricoes.encontroculturalob.com.br',
      badgeLabel: '5ª Edição Confirmada • Inscrições Abertas',
      headline: '5ª Edição — Batalha de Ouro',
      subheadline:
        'Breaking 1vs1 e Breaking 2vs2 na quadra de Ouro Branco - AL.',
      locationName: 'Quadra Poliesportiva de Ouro Branco - AL',
      cityState: 'Ouro Branco - AL',
      ctaPrimary: {
        label: 'Inscrever Crew na 5ª Edição',
        href: 'https://inscricoes.encontroculturalob.com.br',
      },
    }) as EventStatusEdicaoAnunciada;

    const { getByRole, container, cleanup } = await renderAstro(HeroSection, {
      props: { status: announcedStatus },
    });

    try {
      const timeEl = container.querySelector('time');
      expect(timeEl).not.toBeNull();
      expect(timeEl?.getAttribute('datetime')).toBe('2026-08-15');

      const primaryCta = getByRole('link', {
        name: announcedStatus.ctaPrimary.label,
      });
      expect(primaryCta.getAttribute('href')).toBe(
        announcedStatus.registrationUrl
      );
      expect(primaryCta.getAttribute('target')).toBe('_blank');
      expect(primaryCta.getAttribute('rel')).toContain('noopener');
    } finally {
      await cleanup();
    }
  });
});