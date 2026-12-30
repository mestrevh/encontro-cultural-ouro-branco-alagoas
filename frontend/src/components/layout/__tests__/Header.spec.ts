import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import Header from '../Header.astro';

const headerSourcePath = path.resolve(__dirname, '../Header.astro');

describe('SPEC 03, SPEC 20 & SPEC 21 — T4: Header Fluido (R4)', () => {
  it('exibe marca compacta ECOB (sem OURO BRANCO/AL), 5 links diretos clicáveis sem dropdown e botão mobile >= 48px', async () => {
    const { getByRole, container, cleanup } = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/'),
    });

    try {
      const header = getByRole('banner');
      expect(header.tagName.toLowerCase()).toBe('header');

      const brandLink = getByRole('link', { name: /^ECOB$/i });
      expect(brandLink.getAttribute('href')).toBe('/');
      const brandEmblem = brandLink.querySelector('picture img');
      expect(brandEmblem).not.toBeNull();
      expect(brandLink.textContent).not.toMatch(/Ouro Branco\/AL/i);

      const desktopNav = getByRole('navigation', {
        name: /navegação principal/i,
      });

      // Zero <details> dropdown
      expect(desktopNav.querySelectorAll('details')).toHaveLength(0);

      const expectedLinks = [
        { name: '5ª Edição', href: '/' },
        { name: 'Programação', href: '/programacao' },
        { name: 'Modalidades', href: '/modalidades' },
        { name: 'História', href: '/historia' },
        { name: 'Sobre', href: '/sobre' },
      ];

      const navLinks = within(desktopNav).getAllByRole('link');
      expect(
        navLinks.map((a) => ({
          name: a.textContent?.trim(),
          href: a.getAttribute('href'),
        }))
      ).toEqual(expectedLinks);

      // Drawer mobile com os mesmos 5 links diretos (oculto inicialmente via hidden/aria-hidden)
      const drawerNav = getByRole('navigation', {
        name: /menu mobile/i,
        hidden: true,
      });
      const drawerLinks = within(drawerNav).getAllByRole('link', {
        hidden: true,
      });
      expect(
        drawerLinks.map((a) => ({
          name: a.querySelector('span')?.textContent?.trim(),
          href: a.getAttribute('href'),
        }))
      ).toEqual(expectedLinks);

      const menuButton = getByRole('button', { name: 'Abrir menu' });
      expect(menuButton.getAttribute('type')).toBe('button');
      expect(menuButton.getAttribute('aria-expanded')).toBe('false');
      const controlsId = menuButton.getAttribute('aria-controls');
      expect(controlsId).toBeTruthy();
      expect(menuButton.className).toMatch(/\bmin-h-12\b/);
      expect(menuButton.className).toMatch(/\bmin-w-12\b/);

      expect(header.getAttribute('class') ?? '').toContain('z-[60]');
      const drawer = container.querySelector(`#${controlsId}`);
      expect(drawer).not.toBeNull();
      expect(drawer?.getAttribute('role')).toBe('dialog');
      expect(drawer?.getAttribute('aria-modal')).toBe('true');
      expect(drawer?.hasAttribute('hidden')).toBe(true);
      expect(drawer?.getAttribute('aria-hidden')).toBe('true');

      expect(container.textContent).not.toMatch(/comprar ingressos|15ª edição|forró/i);
    } finally {
      await cleanup();
    }
  });

  it('marca aria-current="page" no link História quando em /historia/2019', async () => {
    const { getByRole, container, cleanup } = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/historia/2019'),
    });

    try {
      const desktopNav = getByRole('navigation', {
        name: /navegação principal/i,
      });

      const historiaLink = within(desktopNav).getByRole('link', {
        name: 'História',
      });
      expect(historiaLink.getAttribute('aria-current')).toBe('page');
      expect(historiaLink.className).toContain('border-ouro');
      expect(historiaLink.className).toContain('text-ouro');

      const homeLink = within(desktopNav).getByRole('link', {
        name: '5ª Edição',
      });
      expect(homeLink.getAttribute('aria-current')).toBeNull();

      const drawerHistoria = container.querySelector(
        '[data-mobile-menu-drawer] a[href="/historia"]'
      );
      expect(drawerHistoria?.getAttribute('aria-current')).toBe('page');
    } finally {
      await cleanup();
    }
  });

  it('marca aria-current="page" em /modalidades no Header desktop e no Drawer mobile', async () => {
    const { getByRole, container, cleanup } = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/modalidades'),
    });

    try {
      const desktopNav = getByRole('navigation', {
        name: /navegação principal/i,
      });

      const modalidadesLink = within(desktopNav).getByRole('link', {
        name: 'Modalidades',
      });
      expect(modalidadesLink.getAttribute('href')).toBe('/modalidades');
      expect(modalidadesLink.getAttribute('aria-current')).toBe('page');

      const drawerModalidades = container.querySelector(
        '[data-mobile-menu-drawer] a[href="/modalidades"]'
      );
      expect(drawerModalidades?.getAttribute('aria-current')).toBe('page');
    } finally {
      await cleanup();
    }
  });

  it('garante invariantes: nenhum href inválido, /proxima-edicao ou /batalhas, zero <button> em <a>, zero style inline e zero hex/azul SaaS', async () => {
    const { container, cleanup } = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/modalidades'),
    });

    try {
      const allLinks = Array.from(container.querySelectorAll('a'));
      expect(allLinks.length).toBeGreaterThan(0);

      for (const link of allLinks) {
        const href = link.getAttribute('href') ?? '';
        expect(href).not.toBe('');
        expect(href).not.toBe('#');
        expect(href).not.toBe('/termos');
        expect(href).not.toBe('/privacidade');
        expect(href).not.toMatch(/^\/batalhas(?:#|\/|$)/);
        expect(href).not.toContain('/historia/proxima-edicao');
        expect(link.querySelector('button')).toBeNull();
      }

      expect(container.querySelectorAll('[style]').length).toBe(0);

      const source = fs.readFileSync(headerSourcePath, 'utf-8');
      expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(source).not.toMatch(/\bstyle\s*=/i);
      expect(source).not.toMatch(/bg-slate-|bg-blue-|text-blue-|from-blue-/);
    } finally {
      await cleanup();
    }
  });
});
