import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import {
  PIX_CONFIG,
  SPONSOR_SLOTS,
  SUPPORTERS_PIX,
  type SponsorMarqueeItem,
  type SupporterItem,
} from '@/data/sponsors';
import emblemImg from '@/assets/media/proxima-edicao/perfil-instagram.jpg';
import SponsorsMarqueeSection from '../SponsorsMarqueeSection.astro';

const sectionSourcePath = path.resolve(
  __dirname,
  '../SponsorsMarqueeSection.astro'
);

describe('SPEC 28 & SPEC 29 — T2: SponsorsMarqueeSection (Patrocinadores + Fita Amarela + Pix R$ 10,00 QR Code)', () => {
  it('renderiza Patrocinadores, fita amarela em estado vazio e área Pix simplificada em R$ 10,00 com QR Code, botão Copia e Cola e aviso do Instagram', async () => {
    const { getByRole, queryByRole, container, html, cleanup } =
      await renderAstro(SponsorsMarqueeSection, {
        props: { sponsors: SPONSOR_SLOTS, supporters: [] },
      });

    try {
      const section = container.querySelector('section#apoiadores');
      expect(section).not.toBeNull();
      expect(
        container.querySelector('[data-home-section="supporters-marquee"]')
      ).not.toBeNull();

      const heading = getByRole('heading', { level: 2 });
      expect(heading.textContent?.trim()).toBe('Patrocinadores');
      expect(heading.className).toContain('text-center');

      // Carrossel de Patrocinadores
      const marquee = container.querySelector('[data-sponsors-marquee]');
      expect(marquee).not.toBeNull();
      expect(marquee?.getAttribute('aria-label')).toContain(
        'Encontro Cultural de Ouro Branco - Alagoas'
      );
      expect(html).not.toMatch(/\bECOB\b/);
      expect(marquee?.querySelector('.ecob-marquee-primary')).not.toBeNull();
      const duplicate = marquee?.querySelector('.ecob-marquee-duplicate');
      expect(duplicate).not.toBeNull();
      expect(duplicate?.getAttribute('aria-hidden')).toBe('true');
      expect(marquee?.textContent).toContain('Sua logo aqui');
      expect(marquee?.textContent).toContain('Apoio Master');

      // Fita Amarela de Apoiadores (convite quando supporters está vazio)
      const ribbon = container.querySelector('[data-supporters-ribbon]');
      expect(ribbon).not.toBeNull();
      expect(ribbon?.className).toContain('bg-ouro');
      expect(ribbon?.className).toContain('text-tinta');
      expect(ribbon?.textContent).toMatch(/PIX/i);
      expect(ribbon?.textContent).toMatch(/@encontro_cultural_ob/i);

      // Área Pix simplificada (R$ 10,00 fixo: QR Code + Copia e Cola + aviso Instagram)
      const pixSupport = container.querySelector<HTMLElement>('[data-pix-support]');
      expect(pixSupport).not.toBeNull();

      const pixPayload = pixSupport?.getAttribute('data-pix-payload') ?? '';
      expect(pixPayload.startsWith('000201')).toBe(true);
      expect(pixPayload).toContain(PIX_CONFIG.key);
      expect(pixPayload).toContain('5303986540510.00');
      expect(pixSupport?.textContent).toContain('R$ 10,00');

      // Sem controles antigos (sem chave explícita, sem seletor de valores, sem botão "Copiar chave Pix")
      expect(pixSupport?.textContent).not.toMatch(/Chave Pix/i);
      expect(pixSupport?.textContent).not.toContain(PIX_CONFIG.key);
      expect(
        pixSupport?.querySelectorAll('[data-pix-amount-btn]')
      ).toHaveLength(0);
      expect(
        queryByRole('button', { name: /Copiar chave Pix/i })
      ).toBeNull();

      // QR Code vetorial acessível
      const qrImg = getByRole('img', {
        name: /QR Code Pix.*R\$\s*10,00/i,
      });
      expect(qrImg.tagName.toLowerCase()).toBe('svg');
      const qrPath = qrImg.querySelector('path');
      expect(qrPath).not.toBeNull();
      expect(qrPath?.getAttribute('d')?.startsWith('M')).toBe(true);

      // Botão único Copia e Cola em R$ 10,00
      const copyCodeBtn = getByRole('button', {
        name: /Copiar Pix.*R\$\s*10,00/i,
      });
      expect(copyCodeBtn.className).toContain('min-h-12');
      expect(copyCodeBtn.hasAttribute('data-copy-pix-code')).toBe(true);

      // Aviso para enviar o comprovante no Instagram oficial
      expect(pixSupport?.textContent).toMatch(/comprovante/i);
      expect(pixSupport?.textContent).toMatch(/Instagram/i);
      const igLinks = container.querySelectorAll<HTMLAnchorElement>(
        '[data-pix-support] a[href="https://www.instagram.com/encontro_cultural_ob/"]'
      );
      expect(igLinks).toHaveLength(1);
      const igLink = igLinks[0];
      expect(igLink.getAttribute('target')).toBe('_blank');
      expect(igLink.getAttribute('rel')).toContain('noopener');
      expect(igLink.getAttribute('rel')).toContain('noreferrer');
      expect(igLink.textContent).toMatch(/\(abre em nova aba\)/i);

      expect(html).not.toContain('bg-lambe');
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('renderiza @ dos apoiadores cadastrados na fita amarela e <img> otimizada para patrocinador com logo', async () => {
    const withLogo: readonly SponsorMarqueeItem[] = [
      {
        id: 'parceiro-oficial',
        name: 'Parceiro Oficial',
        slotLabel: 'Patrocinador',
        logo: emblemImg,
        logoAlt: 'Logo Parceiro Oficial',
      },
    ];
    const supporters: readonly SupporterItem[] = [
      {
        id: 'apoiador-1',
        handle: '@bboyjuniorgs_',
        href: 'https://www.instagram.com/bboyjuniorgs_/',
      },
    ];

    const { container, cleanup } = await renderAstro(SponsorsMarqueeSection, {
      props: { sponsors: withLogo, supporters },
    });

    try {
      const primaryTrack = container.querySelector('.ecob-marquee-primary');
      const img = primaryTrack?.querySelector('img');
      expect(img).not.toBeNull();
      expect(img?.getAttribute('alt')).toBe('Logo Parceiro Oficial');
      expect(img?.getAttribute('loading')).toBe('lazy');
      expect(img?.getAttribute('decoding')).toBe('async');

      const ribbon = container.querySelector('[data-supporters-ribbon]');
      const supporterLink = ribbon?.querySelector<HTMLAnchorElement>(
        'a[href="https://www.instagram.com/bboyjuniorgs_/"]'
      );
      expect(supporterLink).not.toBeNull();
      expect(supporterLink?.textContent).toContain('@bboyjuniorgs_');
    } finally {
      await cleanup();
    }
  });

  it('renderiza corretamente a lista real SUPPORTERS_PIX de sponsors.ts (vazia ou com @ cadastrados)', async () => {
    const { container, cleanup } = await renderAstro(SponsorsMarqueeSection, {
      props: { sponsors: SPONSOR_SLOTS, supporters: SUPPORTERS_PIX },
    });

    try {
      const ribbon = container.querySelector('[data-supporters-ribbon]');
      expect(ribbon).not.toBeNull();

      if (SUPPORTERS_PIX.length === 0) {
        expect(ribbon?.textContent).toMatch(/PIX/i);
        expect(ribbon?.textContent).toMatch(/@encontro_cultural_ob/i);
      } else {
        for (const supporter of SUPPORTERS_PIX) {
          expect(supporter.handle.startsWith('@')).toBe(true);
          expect(ribbon?.textContent).toContain(supporter.handle);
          if (supporter.href) {
            const link = ribbon?.querySelector<HTMLAnchorElement>(
              `a[href="${supporter.href}"]`
            );
            expect(link).not.toBeNull();
            expect(link?.getAttribute('target')).toBe('_blank');
            expect(link?.getAttribute('rel')).toContain('noopener');
          }
        }
      }
    } finally {
      await cleanup();
    }
  });

  it('garante zero cores hex hardcoded, zero style inline e zero bg-lambe no fonte', () => {
    const source = fs.readFileSync(sectionSourcePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
    expect(source).not.toContain('bg-lambe');
  });
});
