import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import Button from '../Button.astro';

describe('SPEC 02 — T2: Button Polimórfico & Mobile-First', () => {
  it('renderiza <button type="button"> por padrão quando não recebe href (R4, E2)', async () => {
    const { getByRole, getByText, cleanup } = await renderAstro(Button, {
      slots: { default: 'Confirmar Ação' },
    });

    try {
      const button = getByRole('button', { name: 'Confirmar Ação' });
      expect(button.tagName.toLowerCase()).toBe('button');
      expect(button.getAttribute('type')).toBe('button');
      expect(getByText('Confirmar Ação')).toBe(button);
    } finally {
      await cleanup();
    }
  });

  it('suporta type customizado, estado disabled e ariaLabel no <button> (R4, E2)', async () => {
    const { getByRole, cleanup } = await renderAstro(Button, {
      props: {
        type: 'submit',
        disabled: true,
        ariaLabel: 'Enviar inscrição oficial',
      },
      slots: { default: 'Enviar' },
    });

    try {
      const button = getByRole('button', { name: 'Enviar inscrição oficial' });
      expect(button.getAttribute('type')).toBe('submit');
      expect(button.hasAttribute('disabled')).toBe(true);
    } finally {
      await cleanup();
    }
  });

  it('renderiza <a> sem <button> interno quando recebe href (R4, E1)', async () => {
    const { getByRole, queryByRole, cleanup } = await renderAstro(Button, {
      props: { href: '/acervo' },
      slots: { default: 'Explorar Acervo' },
    });

    try {
      const link = getByRole('link', { name: 'Explorar Acervo' });
      expect(link.tagName.toLowerCase()).toBe('a');
      expect(link.getAttribute('href')).toBe('/acervo');
      expect(link.querySelector('button')).toBeNull();
      expect(queryByRole('button')).toBeNull();
    } finally {
      await cleanup();
    }
  });

  it('adiciona rel="noopener noreferrer" automaticamente quando target="_blank" preservando tokens extras (R4)', async () => {
    const { getByRole, cleanup } = await renderAstro(Button, {
      props: {
        href: 'https://maps.google.com/?q=Ouro+Branco+AL',
        target: '_blank',
        rel: 'external',
      },
      slots: { default: 'Abrir no Mapa' },
    });

    try {
      const link = getByRole('link', { name: 'Abrir no Mapa' });
      expect(link.getAttribute('target')).toBe('_blank');
      const relTokens = (link.getAttribute('rel') ?? '').split(/\s+/);
      expect(relTokens).toContain('external');
      expect(relTokens).toContain('noopener');
      expect(relTokens).toContain('noreferrer');
    } finally {
      await cleanup();
    }
  });

  it('mantém compatibilidade segura com alias legado variant="outline" até SPEC 05', async () => {
    const { getByRole, cleanup } = await renderAstro(Button, {
      props: { variant: 'outline' },
      slots: { default: 'Ver Programação' },
    });

    try {
      const button = getByRole('button', { name: 'Ver Programação' });
      const classes = button.getAttribute('class') ?? '';
      expect(classes).toContain('border-poeira/40');
      expect(classes).toContain('text-algodao');
      expect(classes).not.toMatch(/bg-blue-|bg-slate-/);
    } finally {
      await cleanup();
    }
  });

  it('aplica corretamente todas as variantes semânticas (primary, secondary, ghost, lambe) sem classes SaaS azuis (I2, I3)', async () => {
    const cases = [
      { variant: 'primary' as const, expectedTokens: ['bg-ouro', 'text-tinta'] },
      {
        variant: 'secondary' as const,
        expectedTokens: ['bg-pedra', 'text-algodao', 'border-poeira/40'],
      },
      {
        variant: 'ghost' as const,
        expectedTokens: ['bg-transparent', 'text-algodao'],
      },
      {
        variant: 'lambe' as const,
        expectedTokens: ['bg-tinta', 'text-lambe'],
      },
    ];

    for (const { variant, expectedTokens } of cases) {
      const { getByRole, cleanup } = await renderAstro(Button, {
        props: { variant },
        slots: { default: `Variante ${variant}` },
      });

      try {
        const button = getByRole('button', { name: `Variante ${variant}` });
        const classes = button.getAttribute('class') ?? '';

        for (const token of expectedTokens) {
          expect(classes).toContain(token);
        }
        expect(classes).not.toMatch(/bg-blue-|bg-slate-|text-blue-|ring-blue-/);
      } finally {
        await cleanup();
      }
    }
  });

  it('garante ergonomia Mobile-First: área tátil mínima >= 48px (min-h-12 em sm/md/lg), foco visível e zero CSS inline (SPEC 02 R5 + SPEC 12 R5, I1)', async () => {
    const sizeExpectations = [
      { size: 'sm' as const, expectedMinHeight: 'min-h-12' },
      { size: 'md' as const, expectedMinHeight: 'min-h-12' },
      { size: 'lg' as const, expectedMinHeight: 'min-h-12' },
    ];

    for (const { size, expectedMinHeight } of sizeExpectations) {
      const { getByRole, container, cleanup } = await renderAstro(Button, {
        props: { size },
        slots: { default: `Tamanho ${size}` },
      });

      try {
        const button = getByRole('button', { name: `Tamanho ${size}` });
        const classes = button.getAttribute('class') ?? '';

        expect(classes).toContain(expectedMinHeight);
        expect(classes).toContain('focus-visible:outline-2');
        expect(classes).toContain('focus-visible:outline-offset-2');
        expect(classes).toContain('focus-visible:outline-ouro');
        expect(button.hasAttribute('style')).toBe(false);
        expect(container.querySelectorAll('[style]').length).toBe(0);
      } finally {
        await cleanup();
      }
    }
  });
});
