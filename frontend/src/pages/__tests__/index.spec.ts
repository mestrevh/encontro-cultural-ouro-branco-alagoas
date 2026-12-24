import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import IndexPage from '../index.astro';

const sectionsDir = path.resolve(__dirname, '../../sections');
const indexPagePath = path.resolve(__dirname, '../index.astro');

const EXPECTED_SECTION_ORDER = [
  'hero',
  'ticker',
  'manifesto',
  'modalities',
  'archive-preview',
  'schedule-highlight',
  'practical-info',
  'community-cta',
] as const;

describe('SPEC 05 & SPEC 08 — T1 & T5: Landing Page / Home ECOB 100% Dark Street em 8 Dobras', () => {
  it('renderiza exatamente 1 <h1>, as 8 dobras em ordem narrativa, 100% Dark Street (ZERO bg-lambe) e programação enxuta', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(IndexPage);

    try {
      // BaseLayout ativo (HTML5 pt-BR + landmarks)
      expect(document.documentElement.lang).toBe('pt-BR');
      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');

      // I1 & E3: Exatamente UM <h1> na página /
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/Encontro Cultural de Ouro Branco/i);

      // Hierarquia semântica: múltiplos <h2> para as dobras e <h3> para cards
      const h2s = within(main).getAllByRole('heading', { level: 2 });
      expect(h2s.length).toBeGreaterThanOrEqual(6);
      const h3s = within(main).getAllByRole('heading', { level: 3 });
      expect(h3s.length).toBeGreaterThanOrEqual(6);

      // R1: Exatamente 8 dobras na ordem narrativa oficial
      const sectionBlocks = Array.from(
        main.querySelectorAll('[data-home-section]')
      );
      expect(sectionBlocks.map((el) => el.getAttribute('data-home-section'))).toEqual(
        [...EXPECTED_SECTION_ORDER]
      );

      // Dobra 2 — TickerMarquee em ouro
      const ticker = main.querySelector('[data-home-section="ticker"]');
      expect(ticker?.textContent).toContain('BREAKING 1VS1');
      expect(ticker?.textContent).toContain('BATALHAS 2VS2');
      expect(ticker?.textContent).toContain('BATALHA KIDS');
      expect(ticker?.textContent).toContain('FREE STEP');
      expect(ticker?.textContent).toContain('CYPHERS');
      expect(ticker?.textContent).toContain('OURO BRANCO - AL');
      expect(ticker?.textContent).toContain('SERTÃO NA RUA');

      // Dobra 3 — Manifesto + 4 métricas reais calculadas das coleções
      const manifesto = main.querySelector('[data-home-section="manifesto"]');
      expect(manifesto?.textContent).toMatch(
        /Sol de barro, piso de rua, batida no sertão/i
      );
      expect(manifesto?.textContent).toContain('4 Edições');
      expect(manifesto?.textContent).toContain('2017–2020');
      expect(manifesto?.textContent).toContain('59 Registros');
      expect(manifesto?.textContent).toContain('Nordeste em Roda');

      // SPEC 08 (R6c / I7): 100% Dark Street — ZERO bg-lambe em toda a Home
      expect(main.querySelectorAll('.bg-lambe')).toHaveLength(0);
      expect(html).not.toContain('bg-lambe');

      // SPEC 08 (R6b / I6): Programação enxuta em acervo_preparacao (sem grade simulada)
      const schedule = main.querySelector('[data-home-section="schedule-highlight"]');
      expect(schedule?.textContent).toMatch(/em breve/i);
      expect(schedule?.textContent).not.toMatch(/Grade de Referência|14:00/i);

      // Dobra 7 — Informações Práticas com links reais para /batalhas#codigo-da-roda e /sobre
      const practical = main.querySelector('[data-home-section="practical-info"]');
      expect(practical?.textContent).toMatch(/Ouro Branco/i);
      const practicalLinks = Array.from(practical?.querySelectorAll('a') ?? []).map(
        (a) => a.getAttribute('href')
      );
      expect(practicalLinks).toContain('/batalhas#codigo-da-roda');
      expect(practicalLinks).toContain('/sobre');

      // Dobra 8 — CTA Comunitário com links para /sobre e /acervo
      const community = main.querySelector('[data-home-section="community-cta"]');
      const communityLinks = Array.from(community?.querySelectorAll('a') ?? []).map(
        (a) => a.getAttribute('href')
      );
      expect(communityLinks).toContain('/sobre');
      expect(communityLinks).toContain('/acervo');

      // I5: Verdade cultural — zero dados fictícios ou banco de imagens proibido
      expect(hasForbiddenContent(html)).toBe(false);
      expect(html).not.toMatch(/forr[oó]/i);
      const forbiddenHostPattern = new RegExp(['un', 'splash\\.com'].join(''), 'i');
      expect(html).not.toMatch(forbiddenHostPattern);
    } finally {
      await cleanup();
    }
  });

  it('garante zero botões mortos, todos os CTAs como links reais, zero <video> no load, zero style inline e LCP otimizado (R2, R3, I2, I3, I4)', async () => {
    const { getByRole, document, html, cleanup } = await renderAstro(IndexPage);

    try {
      const main = getByRole('main');

      // I2: Zero botões mortos ou venda falsa de ingressos
      expect(html).not.toMatch(/Garantir Ingresso|Comprar Ingressos/i);
      expect(main.querySelectorAll('button')).toHaveLength(0);
      expect(document.querySelectorAll('a button')).toHaveLength(0);

      // Todos os links dentro do main possuem href real, não-vazio e diferente de '#'
      const mainLinks = within(main).getAllByRole('link');
      expect(mainLinks.length).toBeGreaterThanOrEqual(15);
      for (const link of mainLinks) {
        const href = link.getAttribute('href') ?? '';
        expect(href.trim().length, `Link sem href: ${link.textContent}`).toBeGreaterThan(0);
        expect(href.trim(), `Link âncora morta #: ${link.textContent}`).not.toBe('#');
      }

      // I3: Zero <video> no HTML inicial + presença de VideoFacade
      expect(document.querySelectorAll('video')).toHaveLength(0);
      expect(html.toLowerCase()).not.toContain('<video');
      expect(main.querySelectorAll('[data-video-facade]').length).toBeGreaterThanOrEqual(1);

      // I4: Zero style="..." inline em toda a página
      expect(document.querySelectorAll('[style]')).toHaveLength(0);

      // R3: Hero com imagem eager/high e todas as demais imagens abaixo da dobra com lazy/async
      const heroSection = main.querySelector('[data-home-section="hero"]');
      const heroImgs = Array.from(heroSection?.querySelectorAll('img') ?? []);
      expect(heroImgs.length).toBeGreaterThanOrEqual(1);
      expect(heroImgs[0].getAttribute('loading')).toBe('eager');
      expect(heroImgs[0].getAttribute('fetchpriority')).toBe('high');

      const allMainImgs = Array.from(main.querySelectorAll('img'));
      const belowFoldImgs = allMainImgs.filter((img) => !heroImgs.includes(img));
      expect(belowFoldImgs.length).toBeGreaterThanOrEqual(9);
      for (const img of belowFoldImgs) {
        expect(img.getAttribute('loading')).toBe('lazy');
        expect(img.getAttribute('decoding')).toBe('async');
      }

      // Proteção contra overflow horizontal
      expect(document.body.className).toContain('overflow-x-clip');
    } finally {
      await cleanup();
    }
  });

  it('garante zero cores hex hardcoded e zero style inline nos arquivos-fonte de index.astro e src/sections/*.astro', () => {
    const astroFiles = [
      indexPagePath,
      ...fs
        .readdirSync(sectionsDir)
        .filter((file) => file.endsWith('.astro'))
        .map((file) => path.join(sectionsDir, file)),
    ];

    expect(astroFiles.length).toBeGreaterThanOrEqual(8);

    for (const filePath of astroFiles) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const name = path.basename(filePath);
      expect(content, `Cor hex hardcoded em ${name}`).not.toMatch(
        /#[0-9a-fA-F]{3,8}\b/
      );
      expect(content, `Atributo style inline em ${name}`).not.toMatch(
        /\bstyle\s*=/i
      );
    }
  });
});
