import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import BaseLayout from '../BaseLayout.astro';

const baseLayoutSourcePath = path.resolve(__dirname, '../BaseLayout.astro');

describe('SPEC 03 — T1: BaseLayout (R1, R6, R7b, E1, I1, I2)', () => {
  it('emite estrutura HTML5 pt-BR com Skip Link como primeiro focável, landmarks semânticos e ClientRouter (R1, E1)', async () => {
    const { getByRole, document, html, cleanup } = await renderAstro(
      BaseLayout,
      {
        props: {
          title: 'Acervo Histórico | ECOB',
          description: 'Registros reais do Encontro Cultural de Ouro Branco - AL.',
          canonicalPath: '/acervo',
        },
        slots: {
          default: '<section><h1>Acervo Vivo</h1><p>Conteúdo de teste</p></section>',
        },
      }
    );

    try {
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.title).toBe('Acervo Histórico | ECOB');

      // ClientRouter (astro:transitions)
      expect(
        document.querySelector('meta[name="astro-view-transitions-enabled"]')
      ).not.toBeNull();

      // Skip Link como primeiro elemento focável dentro do <body>
      const skipLink = getByRole('link', {
        name: /pular para o conteúdo principal/i,
      });
      expect(skipLink.getAttribute('href')).toBe('#conteudo-principal');

      const firstFocusable = document.body.querySelector(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      expect(firstFocusable).toBe(skipLink);

      // Landmarks obrigatórios
      const banner = getByRole('banner');
      expect(banner.tagName.toLowerCase()).toBe('header');

      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');
      expect(main.getAttribute('tabindex')).toBe('-1');
      expect(within(main).getByRole('heading', { level: 1, name: 'Acervo Vivo' })).toBeTruthy();

      const footer = getByRole('contentinfo');
      expect(footer.tagName.toLowerCase()).toBe('footer');

      const mobileBottomNav = getByRole('navigation', {
        name: /navegação rápida mobile/i,
      });
      expect(mobileBottomNav).toBeTruthy();

      // SEO/JSON-LD presente no head
      const jsonLdScript = document.querySelector(
        'script[type="application/ld+json"]'
      );
      expect(jsonLdScript).not.toBeNull();
      expect(() => JSON.parse(jsonLdScript?.textContent ?? '')).not.toThrow();

      // Paleta "Sertão Encontra a Rua" e proteção contra overflow horizontal
      expect(document.body.className).toContain('bg-asfalto');
      expect(document.body.className).toContain('text-algodao');
      expect(document.body.className).toContain('overflow-x-clip');
      expect(html).not.toMatch(/bg-slate-900|from-blue-400|bg-blue-500/);
    } finally {
      await cleanup();
    }
  });

  it('garante respiro inferior mobile (pb-20 md:pb-0) para a BottomNav não encobrir o conteúdo (R6, R7b)', async () => {
    const { getByRole, cleanup } = await renderAstro(BaseLayout, {
      props: { title: 'ECOB — Ouro Branco/AL' },
      slots: { default: '<p>Fim da página</p>' },
    });

    try {
      const main = getByRole('main');
      const footer = getByRole('contentinfo');
      const combinedClasses = `${main.getAttribute('class') ?? ''} ${footer.getAttribute('class') ?? ''}`;

      expect(combinedClasses).toMatch(
        /\bpb-20\b|pb-\[calc\(5rem\+env\(safe-area-inset-bottom\)\)\]/
      );
      expect(combinedClasses).toMatch(/\bmd:pb-0\b/);
    } finally {
      await cleanup();
    }
  });

  it('respeita invariantes de acessibilidade e design: zero <button> em <a>, zero style inline e zero hex hardcoded (I1, I2, R7b)', async () => {
    const { container, cleanup } = await renderAstro(BaseLayout, {
      props: { title: 'ECOB — Teste' },
      slots: { default: '<p>Conteúdo</p>' },
    });

    try {
      expect(container.querySelectorAll('a button').length).toBe(0);
      expect(container.querySelectorAll('[style]').length).toBe(0);

      const source = fs.readFileSync(baseLayoutSourcePath, 'utf-8');
      expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(source).not.toMatch(/\bstyle\s*=/i);
      // SPEC 12 R3: remove prop temporário legado wrapMain
      expect(source).not.toMatch(/\bwrapMain\b/);
    } finally {
      await cleanup();
    }
  });
});
