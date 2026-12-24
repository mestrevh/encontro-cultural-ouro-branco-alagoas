import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import SobrePage from '../sobre.astro';

const sobrePagePath = path.resolve(__dirname, '../sobre.astro');
const EXPECTED_YEARS = [2017, 2018, 2019, 2020] as const;

describe('SPEC 07 & SPEC 08 — T4 & T5: Página /sobre 100% Dark Street com Brasão Oficial', () => {
  it('renderiza exatamente 1 <h1>, brasão oficial Nordeste ECOB, história real desde 2017, linha do tempo com links /acervo/2017..2020, manifesto Dark Street (ZERO bg-lambe) e créditos autênticos', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(SobrePage);

    try {
      // BaseLayout + SEO + main landmark
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.title).toMatch(/Sobre/i);
      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');

      // I4: Exatamente um <h1>
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/Encontro Cultural de Ouro Branco|Sobre/i);

      // R4: História verdadeira desde 2017 com frase autêntica e identidade do Sertão Alagoano
      expect(main.textContent).toContain(
        '2017: Ano chave para o início desta grande história'
      );
      expect(main.textContent).toMatch(/Ouro Branco\s*-\s*(AL|Alagoas)/i);
      expect(main.textContent).toMatch(/Sert[aã]o Alagoano/i);
      expect(main.textContent).toContain('Breaking');
      expect(main.textContent).toContain('Free Step');
      expect(main.textContent).toContain('Nordeste ECOB');

      // SPEC 08 (R2): Brasão oficial Nordeste ECOB valorizado em /sobre
      const emblemImg = main.querySelector<HTMLImageElement>(
        'img[alt*="brasão" i], img[alt*="Nordeste ECOB" i]'
      );
      expect(emblemImg).not.toBeNull();

      // R4: Linha do tempo visual das 4 edições com fotos reais HD e links clicáveis para /acervo/2017..2020
      const timeline = main.querySelector('section#linha-do-tempo');
      expect(timeline).not.toBeNull();

      const timelineImages = Array.from(timeline?.querySelectorAll('img') ?? []);
      expect(timelineImages.length).toBeGreaterThanOrEqual(4);
      for (const img of timelineImages) {
        expect(img.getAttribute('loading')).toBe('lazy');
        expect(img.getAttribute('decoding')).toBe('async');
        expect(img.className).toContain('object-cover');
        expect(img.className).toMatch(/\bobject-(center|top)\b/);
      }

      const timelineLinks = within(timeline as HTMLElement)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href'));
      for (const year of EXPECTED_YEARS) {
        expect(timelineLinks).toContain(`/acervo/${year}`);
      }

      // SPEC 08 (R6c / I7): Manifesto em 100% Dark Street — ZERO bg-lambe em toda a página
      const manifesto = main.querySelector('section#manifesto');
      expect(manifesto).not.toBeNull();
      expect(manifesto?.className).not.toContain('bg-lambe');
      expect(html).not.toContain('bg-lambe');
      expect(manifesto?.textContent).toMatch(/juventude/i);
      expect(manifesto?.textContent).toMatch(/Sert[aã]o Alagoano/i);

      // R4: Créditos reais & Apoio Comunitário sem patrocinadores fictícios
      const credits = main.querySelector('section#creditos');
      expect(credits).not.toBeNull();
      expect(credits?.textContent).toContain('JRproductions');
      expect(credits?.textContent).toContain('Jhonw Oficial');
      expect(credits?.textContent).toMatch(/Ouro Branco/i);

      // I1: Zero dados fictícios, zero botões de ingresso, zero style inline
      expect(html).not.toMatch(/Comprar Ingressos|Garantir Ingresso/i);
      expect(html).not.toMatch(/Patrocinador Oficial|Banco Fict[ií]cio/i);
      expect(document.querySelectorAll('a button')).toHaveLength(0);
      expect(document.querySelectorAll('[style]')).toHaveLength(0);
      expect(document.body.className).toContain('overflow-x-clip');
      expect(hasForbiddenContent(html)).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('garante zero cores hex hardcoded e zero style inline no fonte de sobre.astro', () => {
    const source = fs.readFileSync(sobrePagePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
  });
});
