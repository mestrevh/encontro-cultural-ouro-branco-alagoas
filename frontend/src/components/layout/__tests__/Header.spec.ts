import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { getMobileHeaderLabel, normalizePathname } from '@/data/navigation';
import Header from '../Header.astro';

const headerSourcePath = path.resolve(__dirname, '../Header.astro');

describe('SPEC 03, SPEC 20 & SPEC 22 — T4: Header Centralizado sem Logo/ECOB e com Dropdown História (R1)', () => {
  it('remove logo e ECOB do Header, centraliza opções no desktop, restaura anos em História e mantém botão mobile >= 48px', async () => {
    const { getByRole, container, cleanup } = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/'),
    });

    try {
      const header = getByRole('banner');
      expect(header.tagName.toLowerCase()).toBe('header');

      // R1: Sem logo <img> e sem marca/texto ECOB no Header
      expect(header.querySelector('picture img')).toBeNull();
      expect(header.textContent).not.toMatch(/\bECOB\b/);
      expect(header.textContent).not.toMatch(/Ouro Branco\/AL/i);

      // R1: Centralização no desktop
      const headerBar = header.querySelector('.md\\:justify-center');
      expect(headerBar).not.toBeNull();

      // R1 (mobile): Indicador centralizado da página atual
      const mobileTitle = header.querySelector('[data-mobile-page-title]');
      expect(mobileTitle).not.toBeNull();
      expect(mobileTitle?.className).toContain('md:hidden');
      expect(mobileTitle?.className).toContain('text-center');
      expect(mobileTitle?.textContent?.trim()).toBe('5ª Edição');

      const desktopNav = getByRole('navigation', {
        name: /navegação principal/i,
      });

      // 4 links diretos + dropdown História com 5 links (Visão Geral + 2017..2020)
      const directLinks = Array.from(desktopNav.children).filter(
        (el) => el.tagName.toLowerCase() === 'a'
      );
      expect(
        directLinks.map((a) => ({
          name: a.textContent?.trim(),
          href: a.getAttribute('href'),
        }))
      ).toEqual([
        { name: '5ª Edição', href: '/' },
        { name: 'Programação', href: '/programacao' },
        { name: 'Modalidades', href: '/modalidades' },
        { name: 'Sobre', href: '/sobre' },
      ]);

      const historyDetails = desktopNav.querySelector(
        'details[data-header-dropdown]'
      );
      expect(historyDetails).not.toBeNull();
      const summary = historyDetails?.querySelector('summary');
      expect(summary?.textContent?.trim()).toBe('História');

      const historyLinks = Array.from(
        historyDetails?.querySelectorAll('ul a') ?? []
      );
      expect(
        historyLinks.map((a) => ({
          name: a.textContent?.trim(),
          href: a.getAttribute('href'),
        }))
      ).toEqual([
        { name: 'Visão Geral', href: '/historia' },
        { name: '2017', href: '/historia/2017' },
        { name: '2018', href: '/historia/2018' },
        { name: '2019', href: '/historia/2019' },
        { name: '2020', href: '/historia/2020' },
      ]);

      // Drawer mobile com Visão Geral + 2017..2020 e sem ECOB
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
      ).toEqual([
        { name: '5ª Edição', href: '/' },
        { name: 'Programação', href: '/programacao' },
        { name: 'Modalidades', href: '/modalidades' },
        { name: 'Visão Geral', href: '/historia' },
        { name: '2017', href: '/historia/2017' },
        { name: '2018', href: '/historia/2018' },
        { name: '2019', href: '/historia/2019' },
        { name: '2020', href: '/historia/2020' },
        { name: 'Sobre', href: '/sobre' },
      ]);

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

  it('marca aria-current="page" em História e no ano 2019 (sem marcar Visão Geral) quando em /historia/2019', async () => {
    const { getByRole, container, cleanup } = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/historia/2019'),
    });

    try {
      const desktopNav = getByRole('navigation', {
        name: /navegação principal/i,
      });

      const historySummary = desktopNav.querySelector(
        'details[data-header-dropdown] summary'
      );
      expect(historySummary?.getAttribute('aria-current')).toBe('page');
      expect(historySummary?.className).toContain('border-ouro');
      expect(historySummary?.className).toContain('text-ouro');

      const year2019Link = within(desktopNav).getByRole('link', {
        name: '2019',
      });
      expect(year2019Link.getAttribute('aria-current')).toBe('page');

      const overviewLink = within(desktopNav).getByRole('link', {
        name: 'Visão Geral',
      });
      expect(overviewLink.getAttribute('aria-current')).toBeNull();

      const homeLink = within(desktopNav).getByRole('link', {
        name: '5ª Edição',
      });
      expect(homeLink.getAttribute('aria-current')).toBeNull();

      const drawer2019 = container.querySelector(
        '[data-mobile-menu-drawer] a[href="/historia/2019"]'
      );
      expect(drawer2019?.getAttribute('aria-current')).toBe('page');

      const mobileTitle = container.querySelector('[data-mobile-page-title]');
      expect(mobileTitle?.textContent?.trim()).toBe('História - 2019');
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

      const mobileTitle = container.querySelector('[data-mobile-page-title]');
      expect(mobileTitle?.textContent?.trim()).toBe('Modalidades');
    } finally {
      await cleanup();
    }
  });

  it('exibe "História" em /historia e "História - 2017" em /historia/2017 no indicador mobile', async () => {
    const hub = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/historia'),
    });
    try {
      expect(
        hub.container.querySelector('[data-mobile-page-title]')?.textContent?.trim()
      ).toBe('História');
    } finally {
      await hub.cleanup();
    }

    const ed2017 = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/historia/2017'),
    });
    try {
      expect(
        ed2017.container
          .querySelector('[data-mobile-page-title]')
          ?.textContent?.trim()
      ).toBe('História - 2017');
    } finally {
      await ed2017.cleanup();
    }
  });

  it('normaliza rotas .html do build estático (format: file) e atualiza título mobile e aria-current', async () => {
    expect(normalizePathname('/index.html')).toBe('/');
    expect(normalizePathname('/programacao.html')).toBe('/programacao');
    expect(normalizePathname('/historia/2020.html')).toBe('/historia/2020');
    expect(normalizePathname('/404.html')).toBe('/404');

    const cases: Array<[string, string]> = [
      ['/index.html', '5ª Edição'],
      ['/programacao.html', 'Programação'],
      ['/modalidades.html', 'Modalidades'],
      ['/sobre.html', 'Sobre'],
      ['/historia.html', 'História'],
      ['/historia/2017.html', 'História - 2017'],
      ['/historia/2018.html', 'História - 2018'],
      ['/historia/2019.html', 'História - 2019'],
      ['/historia/2020.html', 'História - 2020'],
      ['/404.html', 'Página não encontrada'],
    ];
    for (const [rawPath, expectedLabel] of cases) {
      expect(getMobileHeaderLabel(rawPath)).toBe(expectedLabel);
    }

    const rendered = await renderAstro(Header, {
      request: new Request('https://encontroculturalob.com.br/historia/2020.html'),
    });
    try {
      expect(
        rendered.container
          .querySelector('[data-mobile-page-title]')
          ?.textContent?.trim()
      ).toBe('História - 2020');
      expect(
        rendered.container
          .querySelector('details[data-header-dropdown] summary')
          ?.getAttribute('aria-current')
      ).toBe('page');
      expect(
        rendered.container
          .querySelector('details[data-header-dropdown] a[href="/historia/2020"]')
          ?.getAttribute('aria-current')
      ).toBe('page');
    } finally {
      await rendered.cleanup();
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