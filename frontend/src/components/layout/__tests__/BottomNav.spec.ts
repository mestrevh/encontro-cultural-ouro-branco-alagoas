import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import BottomNav from '../BottomNav.astro';

const bottomNavSourcePath = path.resolve(__dirname, '../BottomNav.astro');

describe('SPEC 03 — T4: BottomNav Mobile Thumb-Zone (R5, R7b, R8, E2, I1, I2)', () => {
  it('renderiza nav fixa na base mobile (md:hidden) com safe-area e exatamente 4 destinos com alvos >= 48px (R5, R7b, E2)', async () => {
    const { getByRole, container, cleanup } = await renderAstro(BottomNav, {
      request: new Request('https://encontroculturalob.com.br/'),
    });

    try {
      const nav = getByRole('navigation', {
        name: 'Navegação rápida mobile',
      });
      const navClasses = nav.getAttribute('class') ?? '';

      expect(navClasses).toContain('fixed');
      expect(navClasses).toContain('bottom-0');
      expect(navClasses).toContain('inset-x-0');
      expect(navClasses).toContain('md:hidden');
      expect(navClasses).toContain('pb-[env(safe-area-inset-bottom)]');

      const links = within(nav).getAllByRole('link');
      expect(links).toHaveLength(4);

      const expectedDestinations = [
        { label: 'Início', href: '/' },
        { label: 'Modalidades', href: '/modalidades' },
        { label: 'História', href: '/historia/2017' },
        { label: 'Programação', href: '/programacao' },
      ];

      expectedDestinations.forEach(({ label, href }, index) => {
        const link = links[index];
        const linkClasses = link.getAttribute('class') ?? '';
        expect(link.textContent?.trim()).toBe(label);
        expect(link.getAttribute('href')).toBe(href);
        expect(linkClasses).toMatch(/\bmin-h-12\b/);
        expect(linkClasses).toContain('px-1');
        expect(linkClasses).toContain('text-[10px]');
        expect(linkClasses).toContain('sm:text-xs');
        expect(link.querySelector('button')).toBeNull();
      });

      // Rota raiz marca apenas Início
      expect(links[0].getAttribute('aria-current')).toBe('page');
      expect(links[1].getAttribute('aria-current')).toBeNull();
      expect(links[2].getAttribute('aria-current')).toBeNull();
      expect(links[3].getAttribute('aria-current')).toBeNull();

      expect(container.querySelectorAll('[style]').length).toBe(0);
    } finally {
      await cleanup();
    }
  });

  it('marca aria-current="page" corretamente em subrotas como /historia/2019 (R8, E2)', async () => {
    const { getByRole, cleanup } = await renderAstro(BottomNav, {
      request: new Request('https://encontroculturalob.com.br/historia/2019'),
    });

    try {
      const nav = getByRole('navigation', {
        name: 'Navegação rápida mobile',
      });

      const inicio = within(nav).getByRole('link', { name: 'Início' });
      const modalidades = within(nav).getByRole('link', { name: 'Modalidades' });
      const historia = within(nav).getByRole('link', { name: 'História' });
      const programacao = within(nav).getByRole('link', { name: 'Programação' });

      expect(historia.getAttribute('aria-current')).toBe('page');
      expect(inicio.getAttribute('aria-current')).toBeNull();
      expect(modalidades.getAttribute('aria-current')).toBeNull();
      expect(programacao.getAttribute('aria-current')).toBeNull();
    } finally {
      await cleanup();
    }
  });

  it('marca Modalidades (/modalidades) com aria-current="page" quando na rota /modalidades (SPEC 11: R2, E2)', async () => {
    const { getByRole, cleanup } = await renderAstro(BottomNav, {
      request: new Request('https://encontroculturalob.com.br/modalidades'),
    });

    try {
      const nav = getByRole('navigation', {
        name: 'Navegação rápida mobile',
      });

      const inicio = within(nav).getByRole('link', { name: 'Início' });
      const modalidades = within(nav).getByRole('link', { name: 'Modalidades' });
      const historia = within(nav).getByRole('link', { name: 'História' });
      const programacao = within(nav).getByRole('link', { name: 'Programação' });

      expect(modalidades.getAttribute('href')).toBe('/modalidades');
      expect(modalidades.getAttribute('aria-current')).toBe('page');
      expect(inicio.getAttribute('aria-current')).toBeNull();
      expect(historia.getAttribute('aria-current')).toBeNull();
      expect(programacao.getAttribute('aria-current')).toBeNull();
    } finally {
      await cleanup();
    }
  });

  it('marca Programação (/programacao) como ativo em /programacao e não usa hex/inline style (SPEC 18 R1, R8, I1, I2)', async () => {
    const { getByRole, cleanup } = await renderAstro(BottomNav, {
      request: new Request('https://encontroculturalob.com.br/programacao'),
    });

    try {
      const nav = getByRole('navigation', {
        name: 'Navegação rápida mobile',
      });

      const programacao = within(nav).getByRole('link', { name: 'Programação' });
      expect(programacao.getAttribute('aria-current')).toBe('page');

      const source = fs.readFileSync(bottomNavSourcePath, 'utf-8');
      expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(source).not.toMatch(/\bstyle\s*=/i);
    } finally {
      await cleanup();
    }
  });

  it('suporta trailing slash (/historia/) e evita falso positivo de prefixo parcial (/historia-extra) (R8)', async () => {
    const trailingSlashRender = await renderAstro(BottomNav, {
      request: new Request('https://encontroculturalob.com.br/historia/'),
    });

    try {
      const nav = trailingSlashRender.getByRole('navigation', {
        name: 'Navegação rápida mobile',
      });
      expect(
        within(nav).getByRole('link', { name: 'História' }).getAttribute('aria-current')
      ).toBe('page');
    } finally {
      await trailingSlashRender.cleanup();
    }

    const partialPrefixRender = await renderAstro(BottomNav, {
      request: new Request('https://encontroculturalob.com.br/historia-extra'),
    });

    try {
      const nav = partialPrefixRender.getByRole('navigation', {
        name: 'Navegação rápida mobile',
      });
      expect(
        within(nav).getByRole('link', { name: 'História' }).getAttribute('aria-current')
      ).toBeNull();
    } finally {
      await partialPrefixRender.cleanup();
    }
  });
});
