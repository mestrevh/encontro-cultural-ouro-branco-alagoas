import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import SobrePage from '../sobre.astro';

const sobrePagePath = path.resolve(__dirname, '../sobre.astro');

describe('SPEC 21 — T3: Página /sobre Simplificada e Centralizada', () => {
  it('renderiza exatamente 1 <h1>, layout centralizado, logo oficial, link Instagram com @encontro_cultural_ob e links para / e /historia', async () => {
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

      // Layout centralizado com logo oficial
      expect(main.querySelector('.text-center')).not.toBeNull();
      const logoImg = main.querySelector<HTMLImageElement>(
        'img[alt*="Encontro Cultural de Ouro Branco" i]'
      );
      expect(logoImg).not.toBeNull();
      expect(html).not.toMatch(/\bECOB\b/);

      // Link Instagram centralizado com @encontro_cultural_ob
      const igLink = getByRole('link', { name: /@encontro_cultural_ob/i });
      expect(igLink.getAttribute('href')).toBe(
        'https://www.instagram.com/encontro_cultural_ob/'
      );
      expect(igLink.getAttribute('target')).toBe('_blank');
      expect(igLink.getAttribute('rel')).toContain('noopener');
      expect(igLink.getAttribute('rel')).toContain('noreferrer');
      expect(igLink.textContent).toMatch(/\(abre em nova aba\)/i);
      expect(igLink.className).toContain('min-h-12');
      expect(igLink.querySelector('svg')).not.toBeNull();

      // Texto conciso sobre o ECOB em Ouro Branco - AL
      expect(main.textContent).toMatch(/Ouro Branco\s*-\s*AL/i);
      expect(main.textContent).toContain('2017');

      // Links diretos para 5ª Edição e História
      expect(main.querySelector('a[href="/"]')).not.toBeNull();
      expect(main.querySelector('a[href="/historia"]')).not.toBeNull();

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
