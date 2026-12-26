import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import Header from '../Header.astro';

const headerSourcePath = path.resolve(__dirname, '../Header.astro');

describe('SPEC 03 — T3: Header (R3, R7b, R8, I1, I2)', () => {
  it('exibe marca ECOB — Ouro Branco/AL, navegação principal com as 5 rotas reais e botão de menu acessível (R3, R7b)', async () => {
    const { getByRole, container, cleanup } = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/'),
    });

    try {
      const header = getByRole('banner');
      expect(header.tagName.toLowerCase()).toBe('header');

      // Marca ECOB — Ouro Branco/AL com brasão oficial Batalha de Ouro linkando para /
      const brandLink = getByRole('link', { name: /ecob.*ouro branco\/al/i });
      expect(brandLink.getAttribute('href')).toBe('/');
      const brandEmblem = brandLink.querySelector('picture img');
      expect(brandEmblem).not.toBeNull();

      // Navegação principal desktop com rotas + dropdown História (2017–2020 e Próxima Edição)
      const desktopNav = getByRole('navigation', {
        name: /navegação principal/i,
      });
      const expectedLinks = [
        { name: 'Início', href: '/' },
        { name: 'Modalidades', href: '/modalidades' },
        { name: 'Programação', href: '/programacao' },
        { name: 'Sobre', href: '/sobre' },
      ];
      const historyChildren = [
        { name: '2017', href: '/historia/2017' },
        { name: '2018', href: '/historia/2018' },
        { name: '2019', href: '/historia/2019' },
        { name: '2020', href: '/historia/2020' },
        { name: 'Próxima Edição', href: '/historia/proxima-edicao' },
      ];

      const summary = desktopNav.querySelector('details summary');
      expect(summary?.textContent?.trim()).toBe('História');
      const dropdownLinks = Array.from(
        desktopNav.querySelectorAll('details ul a')
      ).map((a) => ({
        name: a.textContent?.trim(),
        href: a.getAttribute('href'),
      }));
      expect(dropdownLinks).toEqual(historyChildren);

      const navLinks = within(desktopNav).getAllByRole('link');
      expect(navLinks).toHaveLength(
        expectedLinks.length + historyChildren.length
      );

      for (const { name, href } of expectedLinks) {
        const link = within(desktopNav).getByRole('link', { name });
        expect(link.getAttribute('href')).toBe(href);
      }

      // Botão gatilho do drawer mobile com ARIA, borda de alto contraste e alvo tátil >= 48px
      const menuButton = getByRole('button', { name: 'Abrir menu' });
      expect(menuButton.getAttribute('type')).toBe('button');
      expect(menuButton.getAttribute('aria-expanded')).toBe('false');
      const controlsId = menuButton.getAttribute('aria-controls');
      expect(controlsId).toBeTruthy();
      expect(menuButton.className).toMatch(/\bmin-h-12\b/);
      expect(menuButton.className).toMatch(/\bmin-w-12\b/);
      expect(menuButton.className).toContain('border-poeira/35');

      // SPEC 12 (R5) & SPEC 18 (R2): separador decorativo "/" oculto de leitores de tela e brasão com motion-safe
      expect(brandEmblem?.getAttribute('class') ?? '').toContain(
        'motion-safe:group-hover:scale-105'
      );
      const separatorSlash = Array.from(brandLink.querySelectorAll('span')).find(
        (span) => span.textContent?.trim() === '/'
      );
      expect(separatorSlash).not.toBeUndefined();
      expect(separatorSlash?.getAttribute('aria-hidden')).toBe('true');
      expect(separatorSlash?.className).toContain('text-poeira/60');

      // SPEC 12 (R5) & SPEC 18 (Fix Drawer Mobile): Drawer mobile cobre tela cheia (top-0 bottom-0 z-[60]) acima da BottomNav sem vazar conteúdo no topo
      expect(header.getAttribute('class') ?? '').toContain('z-[60]');
      const drawer = container.querySelector(`#${controlsId}`);
      expect(drawer).not.toBeNull();
      expect(drawer?.getAttribute('role')).toBe('dialog');
      expect(drawer?.getAttribute('aria-modal')).toBe('true');
      expect(drawer?.getAttribute('aria-label')).toBe('Menu de navegação');
      expect(drawer?.hasAttribute('hidden')).toBe(true);
      expect(drawer?.getAttribute('aria-hidden')).toBe('true');
      expect(drawer?.getAttribute('class') ?? '').toMatch(/\bmd:hidden\b/);
      expect(drawer?.getAttribute('class') ?? '').toMatch(/\btop-0\b/);
      expect(drawer?.getAttribute('class') ?? '').not.toMatch(/\btop-16\b/);
      expect(drawer?.getAttribute('class') ?? '').toMatch(/\bbottom-0\b/);
      expect(drawer?.getAttribute('class') ?? '').toContain('z-[60]');
      expect(drawer?.getAttribute('class') ?? '').toContain(
        'pb-[calc(5rem+env(safe-area-inset-bottom))]'
      );

      // Verdade cultural: zero botão morto "Comprar Ingressos" ou links inválidos
      expect(container.textContent).not.toMatch(/comprar ingressos|15ª edição|forró/i);
    } finally {
      await cleanup();
    }
  });

  it('marca aria-current="page" no menu História em subrotas como /historia/2019 (R8)', async () => {
    const { getByRole, container, cleanup } = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/historia/2019'),
    });

    try {
      const desktopNav = getByRole('navigation', {
        name: /navegação principal/i,
      });

      const historySummary = desktopNav.querySelector('details summary');
      expect(historySummary?.getAttribute('aria-current')).toBe('page');
      expect(historySummary?.className).toContain('border-b-2');
      expect(historySummary?.className).toContain('border-ouro');
      expect(historySummary?.className).toContain('text-ouro');

      const yearLink = desktopNav.querySelector(
        'details ul a[href="/historia/2019"]'
      );
      expect(yearLink?.getAttribute('aria-current')).toBe('page');

      const inicioLink = within(desktopNav).getByRole('link', {
        name: 'Início',
      });
      expect(inicioLink.getAttribute('aria-current')).toBeNull();

      // Também marca no Drawer mobile
      const drawerYear = container.querySelector(
        '[data-mobile-menu-drawer] a[href="/historia/2019"]'
      );
      expect(drawerYear?.getAttribute('aria-current')).toBe('page');
    } finally {
      await cleanup();
    }
  });

  it('marca aria-current="page" em /modalidades no Header desktop e no Drawer mobile (SPEC 11: R2, E2)', async () => {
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
      expect(
        drawerModalidades?.querySelector('span')?.textContent?.trim()
      ).toBe('Modalidades');
    } finally {
      await cleanup();
    }
  });

  it('garante invariantes: nenhum href inválido ou /batalhas, zero <button> em <a>, zero style inline e zero cores hex/azul SaaS (I1, I2)', async () => {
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
