import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { SITE_METADATA } from '@/data/site';
import Footer from '../Footer.astro';

const footerSourcePath = path.resolve(__dirname, '../Footer.astro');

describe('SPEC 03 — T5: Footer Real & Verdade Cultural (R6, R7, R7b, I1, I2)', () => {
  it('renderiza identidade real do ECOB em Ouro Branco - AL e os 5 links internos válidos (R7, R7b)', async () => {
    const { getByRole, container, cleanup } = await renderAstro(Footer);

    try {
      const footer = getByRole('contentinfo');
      expect(footer.tagName.toLowerCase()).toBe('footer');

      // Respiro inferior com safe-area contra a BottomNav mobile (SPEC 03 R6 + SPEC 12 R4)
      const footerClasses = footer.getAttribute('class') ?? '';
      expect(footerClasses).toContain(
        'pb-[calc(5rem+env(safe-area-inset-bottom))]'
      );
      expect(footerClasses).toContain('md:pb-0');
      expect(footerClasses).toContain('overflow-x-clip');

      // Identidade real do ECOB
      const text = footer.textContent ?? '';
      expect(text).toContain('Encontro Cultural de Ouro Branco');
      expect(text).toContain('Ouro Branco');
      expect(text).toMatch(/Alagoas|AL/);
      expect(text).toMatch(/Hip Hop/i);
      expect(text).toMatch(/Breaking/i);
      expect(text).toMatch(/Free Step/i);

      // Navegação interna com as 5 rotas reais na nova ordem (SPEC 20)
      const nav = within(footer).getByRole('navigation');
      const expectedRoutes = [
        { name: '5ª Edição', href: '/' },
        { name: 'Programação', href: '/programacao' },
        { name: 'Modalidades', href: '/modalidades' },
        { name: 'História', href: '/historia' },
        { name: 'Sobre', href: '/sobre' },
      ];

      const navLinks = within(nav).getAllByRole('link');
      expect(
        navLinks.map((l) => ({
          name: l.textContent?.trim(),
          href: l.getAttribute('href'),
        }))
      ).toEqual(expectedRoutes);

      for (const link of navLinks) {
        expect(link.getAttribute('class') ?? '').toMatch(/\bmin-h-12\b/);
        expect(link.getAttribute('class') ?? '').toMatch(/\bmin-w-12\b/);
      }

      expect(container.querySelectorAll('a button').length).toBe(0);
      expect(container.querySelectorAll('[style]').length).toBe(0);
    } finally {
      await cleanup();
    }
  });

  it('exibe Instagram oficial (@encontro_cultural_ob) em Canais Oficiais, mantém WhatsApp/e-mail indefinidos e proíbe links 404 ou inventados (SPEC 19 R5, I2)', async () => {
    const { getByRole, container, cleanup } = await renderAstro(Footer);

    try {
      const links = Array.from(container.querySelectorAll('a'));
      expect(links.length).toBeGreaterThanOrEqual(6);

      const instagramLink = getByRole('link', {
        name: /Instagram oficial do ECOB/i,
      });
      expect(instagramLink.getAttribute('href')).toBe(
        'https://www.instagram.com/encontro_cultural_ob/'
      );
      expect(instagramLink.getAttribute('target')).toBe('_blank');
      expect(instagramLink.getAttribute('rel')).toContain('noopener');
      expect(instagramLink.getAttribute('rel')).toContain('noreferrer');
      expect(instagramLink.textContent).toMatch(/\(abre em nova aba\)/i);

      for (const link of links) {
        const href = link.getAttribute('href') ?? '';
        expect(href).not.toBe('');
        expect(href).not.toBe('#');
        expect(href).not.toBe('/termos');
        expect(href).not.toBe('/privacidade');
        expect(href).not.toMatch(/^\/batalhas(?:#|\/|$)/);
        expect(href).not.toMatch(/facebook\.com|wa\.me|whatsapp|mailto:/i);
        expect(link.querySelector('button')).toBeNull();
      }

      const text = container.textContent ?? '';
      expect(text).not.toMatch(/15ª\s*edição/i);
      expect(text).not.toMatch(/forró/i);
      expect(text).not.toMatch(/comprar ingressos/i);
      expect(text).not.toMatch(/termos de uso/i);
      expect(text).not.toMatch(/privacidade/i);

      const source = fs.readFileSync(footerSourcePath, 'utf-8');
      expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(source).not.toMatch(/\bstyle\s*=/i);
      expect(source).not.toMatch(/bg-slate-|bg-blue-|text-blue-|from-blue-/);

      // Verdade cultural (SPEC 19): apenas Instagram oficial ativo; WhatsApp e e-mail permanecem indefinidos
      expect(SITE_METADATA.instagramUrl).toBe(
        'https://www.instagram.com/encontro_cultural_ob/'
      );
      expect(SITE_METADATA.whatsappUrl).toBeUndefined();
      expect(SITE_METADATA.email).toBeUndefined();
    } finally {
      await cleanup();
    }
  });
});
