import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import SobrePage from '../sobre.astro';

const sobrePagePath = path.resolve(__dirname, '../sobre.astro');

describe('SPEC 21 & SPEC 22 — T3: Página /sobre Simplificada com Organizadores (R8)', () => {
  it('renderiza exatamente 1 <h1>, sem logo, sem @encontro_cultural_ob e sem botões para / ou /historia no corpo, exibindo Organizadores (@bboyjuniorgs_ e viih.torugo@gmail.com)', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(SobrePage);

    try {
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.title).toMatch(/Sobre/i);
      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');

      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(
        /Sobre o Encontro Cultural de Ouro Branco - Alagoas/i
      );

      // Layout centralizado sem logo <img> e sem @encontro_cultural_ob no corpo
      expect(main.querySelector('.text-center')).not.toBeNull();
      expect(main.querySelector('img')).toBeNull();
      expect(
        main.querySelector(
          'a[href="https://www.instagram.com/encontro_cultural_ob/"]'
        )
      ).toBeNull();
      expect(html).not.toMatch(/\bECOB\b/);

      // Bloco Organizadores com Instagram (@bboyjuniorgs_) e e-mail (viih.torugo@gmail.com)
      const mainQueries = within(main);
      const orgHeading = mainQueries.getByRole('heading', {
        level: 2,
        name: /^Organizadores$/i,
      });
      expect(orgHeading).toBeTruthy();

      const igOrgLink = mainQueries.getByRole('link', {
        name: /@bboyjuniorgs_/i,
      });
      expect(igOrgLink.getAttribute('href')).toBe(
        'https://www.instagram.com/bboyjuniorgs_/'
      );
      expect(igOrgLink.getAttribute('target')).toBe('_blank');
      expect(igOrgLink.getAttribute('rel')).toContain('noopener');
      expect(igOrgLink.getAttribute('rel')).toContain('noreferrer');
      expect(igOrgLink.textContent).toMatch(/\(abre em nova aba\)/i);
      expect(igOrgLink.className).toContain('min-h-12');
      expect(igOrgLink.querySelector('svg')).not.toBeNull();

      const emailLink = mainQueries.getByRole('link', {
        name: /viih\.torugo@gmail\.com/i,
      });
      expect(emailLink.getAttribute('href')).toBe(
        'mailto:viih.torugo@gmail.com'
      );
      expect(emailLink.className).toContain('min-h-12');
      expect(emailLink.querySelector('svg')).not.toBeNull();

      // Texto institucional mesclado em um único parágrafo sem repetir Ouro Branco - AL
      const paragraphs = main.querySelectorAll('p');
      expect(paragraphs).toHaveLength(1);
      const paragraphText = paragraphs[0].textContent ?? '';
      expect(paragraphText).toMatch(
        /Encontro Cultural de Ouro Branco\s*-\s*AL/i
      );
      expect(paragraphText).toContain('2017');
      expect(paragraphText).toMatch(/Breaking/i);
      expect(paragraphText).toMatch(/Cultura Hip Hop/i);
      expect(paragraphText).toMatch(/Sertão Alagoano/i);
      expect(paragraphText).toMatch(/B-Boys/i);
      expect(paragraphText).toMatch(/B-Girls/i);
      expect(paragraphText).toMatch(/5ª Edição\s*—\s*Batalha de Ouro/i);
      expect(
        paragraphText.match(/Ouro Branco\s*-\s*AL/gi) ?? []
      ).toHaveLength(1);

      // Sem botões redundantes para 5ª Edição ou História no corpo de /sobre
      expect(main.querySelector('a[href="/"]')).toBeNull();
      expect(main.querySelector('a[href="/historia"]')).toBeNull();

      // Sem seções longas repetidas nem Código da Roda
      expect(main.querySelector('#linha-do-tempo')).toBeNull();
      expect(main.querySelector('#manifesto')).toBeNull();
      expect(main.querySelector('#creditos')).toBeNull();
      expect(html).not.toMatch(/c[oó]digo da roda|codigo-da-roda/i);
      expect(html).not.toContain('bg-lambe');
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
    expect(source).not.toContain('bg-lambe');
  });
});