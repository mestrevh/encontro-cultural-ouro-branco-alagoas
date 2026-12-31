import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import { SITE_METADATA } from '@/data/site';
import Footer from '../Footer.astro';

const footerSourcePath = path.resolve(__dirname, '../Footer.astro');

describe('SPEC 03 & SPEC 22 — T5: Footer Minimalista com Instagram + YouTube SVG e Copyright 2017 (R6)', () => {
  it('renderiza ícones de Instagram e YouTube oficiais e copyright © 2017, removendo logo, ECOB, navegação e lema extra', async () => {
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

      // Sem logo <img>, sem ECOB, sem <nav>, sem texto legado
      expect(footer.querySelector('picture img')).toBeNull();
      expect(footer.querySelector('nav')).toBeNull();
      const text = footer.textContent ?? '';
      expect(text).not.toMatch(/\bECOB\b/);
      expect(text).not.toMatch(/Free Step/i);
      expect(text).not.toMatch(/Uma Lenda Nunca Morre/i);
      expect(text).not.toMatch(/Navega[çc][aã]o/i);

      // Copyright exato pedido na SPEC 22 R6
      expect(text).toContain(
        '© 2017 Encontro Cultural de Ouro Branco — Alagoas. Todos os direitos reservados.'
      );

      // Ícone do Instagram clicável apontando para @encontro_cultural_ob
      const instagramLink = getByRole('link', {
        name: /Instagram oficial do Encontro Cultural de Ouro Branco/i,
      });
      expect(instagramLink.getAttribute('href')).toBe(
        'https://www.instagram.com/encontro_cultural_ob/'
      );
      expect(instagramLink.getAttribute('target')).toBe('_blank');
      expect(instagramLink.getAttribute('rel')).toContain('noopener');
      expect(instagramLink.getAttribute('rel')).toContain('noreferrer');
      expect(instagramLink.className).toMatch(/\bmin-h-12\b/);
      expect(instagramLink.className).toMatch(/\bmin-w-12\b/);
      expect(instagramLink.querySelector('svg')).not.toBeNull();
      expect(instagramLink.textContent).toMatch(/\(abre em nova aba\)/i);

      // Ícone do YouTube clicável apontando para @encontroculturalob7594
      const youtubeLink = getByRole('link', {
        name: /YouTube oficial do Encontro Cultural de Ouro Branco/i,
      });
      expect(youtubeLink.getAttribute('href')).toBe(
        'https://www.youtube.com/@encontroculturalob7594'
      );
      expect(youtubeLink.getAttribute('target')).toBe('_blank');
      expect(youtubeLink.getAttribute('rel')).toContain('noopener');
      expect(youtubeLink.getAttribute('rel')).toContain('noreferrer');
      expect(youtubeLink.className).toMatch(/\bmin-h-12\b/);
      expect(youtubeLink.className).toMatch(/\bmin-w-12\b/);
      expect(youtubeLink.querySelector('svg')).not.toBeNull();
      expect(youtubeLink.textContent).toMatch(/\(abre em nova aba\)/i);

      expect(container.querySelectorAll('a button').length).toBe(0);
      expect(container.querySelectorAll('[style]').length).toBe(0);
    } finally {
      await cleanup();
    }
  });

  it('mantém apenas os links oficiais de Instagram e YouTube, WhatsApp/e-mail indefinidos e zero código legado', async () => {
    const { container, cleanup } = await renderAstro(Footer);

    try {
      const links = Array.from(container.querySelectorAll('a'));
      expect(links).toHaveLength(2);
      expect(links.map((l) => l.getAttribute('href'))).toEqual([
        'https://www.instagram.com/encontro_cultural_ob/',
        'https://www.youtube.com/@encontroculturalob7594',
      ]);

      for (const link of links) {
        const href = link.getAttribute('href') ?? '';
        expect(href).not.toMatch(/facebook\.com|wa\.me|whatsapp|mailto:/i);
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

      expect(SITE_METADATA.instagramUrl).toBe(
        'https://www.instagram.com/encontro_cultural_ob/'
      );
      expect(SITE_METADATA.youtubeUrl).toBe(
        'https://www.youtube.com/@encontroculturalob7594'
      );
      expect(SITE_METADATA.whatsappUrl).toBeUndefined();
      expect(SITE_METADATA.email).toBeUndefined();
    } finally {
      await cleanup();
    }
  });
});