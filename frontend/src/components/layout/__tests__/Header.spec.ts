import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import Header from '../Header.astro';

const headerSourcePath = path.resolve(__dirname, '../Header.astro');

describe('SPEC 03 & SPEC 20 — T1: Header (R1, I1, I2)', () => {
  it('exibe marca ECOB — Ouro Branco/AL, navegação na ordem 5ª Edição, Programação, Modalidades, História (2017–2020 sem Próxima Edição), Sobre e botão mobile >= 48px', async () => {
    const { getByRole, container, cleanup } = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/'),
    });

    try {
      const header = getByRole('banner');
      expect(header.tagName.toLowerCase()).toBe('header');

      const brandLink = getByRole('link', { name: /ecob.*ouro branco\/al/i });
      expect(brandLink.getAttribute('href')).toBe('/');
      const brandEmblem = brandLink.querySelector('picture img');
      expect(brandEmblem).not.toBeNull();

      const desktopNav = getByRole('navigation', {
        name: /navegação principal/i,
      });

      const directLinks = Array.from(
        desktopNav.querySelectorAll(':scope > a')
      ).map((a) => ({
        name: a.textContent?.trim(),
        href: a.getAttribute('href'),
      }));

      expect(directLinks).toEqual([
        { name: '5ª Edição', href: '/' },
        { name: 'Programação', href: '/programacao' },
        { name: 'Modalidades', href: '/modalidades' },
        { name: 'Sobre', href: '/sobre' },
      ]);

      // Ordem visual completa dos filhos diretos da nav desktop
      const topLevelLabels = Array.from(desktopNav.children).map((el) =>
        el.tagName.toLowerCase() === 'details'
          ? el.querySelector('summary')?.textContent?.trim()
          : el.textContent?.trim()
      );
      expect(topLevelLabels).toEqual([
        '5ª Edição',
        'Programação',
        'Modalidades',
        'História',
        'Sobre',
      ]);

      const historyChildren = [
        { name: 'Linha do Tempo', href: '/historia' },
        { name: '2017', href: '/historia/2017' },
        { name: '2018', href: '/historia/2018' },
        { name: '2019', href: '/historia/2019' },
        { name: '2020', href: '/historia/2020' },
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
      expect(container.textContent).not.toMatch(/Pr[oó]xima Edi[cç][aã]o/i);

      const navLinks = within(desktopNav).getAllByRole('link');
      expect(navLinks).toHaveLength(directLinks.length + historyChildren.length);

      const menuButton = getByRole('button', { name: 'Abrir menu' });
      expect(menuButton.getAttribute('type')).toBe('button');
      expect(menuButton.getAttribute('aria-expanded')).toBe('false');
      const controlsId = menuButton.getAttribute('aria-controls');
      expect(controlsId).toBeTruthy();
      expect(menuButton.className).toMatch(/\bmin-h-12\b/);
      expect(menuButton.className).toMatch(/\bmin-w-12\b/);
      expect(menuButton.className).toContain('border-poeira/35');

      expect(brandEmblem?.getAttribute('class') ?? '').toContain(
        'motion-safe:group-hover:scale-105'
      );
      const separatorSlash = Array.from(brandLink.querySelectorAll('span')).find(
        (span) => span.textContent?.trim() === '/'
      );
      expect(separatorSlash).not.toBeUndefined();
      expect(separatorSlash?.getAttribute('aria-hidden')).toBe('true');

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

  it('marca aria-current="page" apenas em 2019 (não em /historia) e no summary História quando em /historia/2019', async () => {
    const { getByRole, container, cleanup } = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/historia/2019'),
    });

    try {
      const desktopNav = getByRole('navigation', {
        name: /navegação principal/i,
      });

      const historySummary = desktopNav.querySelector('details summary');
      expect(historySummary?.getAttribute('aria-current')).toBe('page');
      expect(historySummary?.className).toContain('border-ouro');
      expect(historySummary?.className).toContain('text-ouro');

      const hubLink = desktopNav.querySelector(
        'details ul a[href="/historia"]'
      );
      expect(hubLink?.getAttribute('aria-current')).toBeNull();

      const yearLink = desktopNav.querySelector(
        'details ul a[href="/historia/2019"]'
      );
      expect(yearLink?.getAttribute('aria-current')).toBe('page');

      const homeLink = within(desktopNav).getByRole('link', {
        name: '5ª Edição',
      });
      expect(homeLink.getAttribute('aria-current')).toBeNull();

      const drawerHub = container.querySelector(
        '[data-mobile-menu-drawer] a[href="/historia"]'
      );
      expect(drawerHub?.getAttribute('aria-current')).toBeNull();

      const drawerYear = container.querySelector(
        '[data-mobile-menu-drawer] a[href="/historia/2019"]'
      );
      expect(drawerYear?.getAttribute('aria-current')).toBe('page');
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
