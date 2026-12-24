import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/dom';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import { FAQ_ITEMS } from '@/data/faq';
import { GUESTS } from '@/data/guests';
import { validateEventStatus } from '@/data/event-status';
import ProgramacaoPage from '../programacao.astro';

const programacaoPagePath = path.resolve(__dirname, '../programacao.astro');

describe('SPEC 07 — T3: Página /programacao (R3, R5, E2, I1, I2, I3, I4)', () => {
  it('renderiza exatamente 1 <h1>, estado honesto acervo_preparacao, grade de referência, destaques filtráveis, #como-chegar seguro e #faq nativo (R3, R5, E2, I1–I4)', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(ProgramacaoPage);

    try {
      // BaseLayout + SEO + main landmark
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.title).toMatch(/Programa[cç][aã]o/i);
      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');

      // I4: Exatamente um <h1>
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/Programa[cç][aã]o/i);

      // R3: Estado honesto acervo_preparacao
      expect(main.textContent).toContain('Próxima Edição em Preparação');
      expect(main.textContent).toContain(
        'Grade de Referência — Datas oficiais em breve'
      );
      expect(main.textContent).toContain('Batalha Kids');
      expect(main.textContent).toContain('14:00');
      expect(main.textContent).toContain('Ouro Branco — Sertão Alagoano');

      // R3: Destaques & Participações com chips de filtro >= 48px, originCity e EC 2018 / EC 2019
      const guestsRoot = main.querySelector('[data-guests-root]');
      expect(guestsRoot).not.toBeNull();
      const guestCards = Array.from(
        guestsRoot?.querySelectorAll('[data-guest-item]') ?? []
      );
      expect(guestCards).toHaveLength(GUESTS.length);
      expect(guestsRoot?.textContent).toContain('EC 2018');
      expect(guestsRoot?.textContent).toContain('EC 2019');
      expect(guestsRoot?.textContent).toContain('Ouro Branco - AL');
      expect(guestsRoot?.textContent).toContain('Inhapi - AL');
      expect(guestsRoot?.textContent).toContain('Aracaju - SE');

      const filterButtons = Array.from(
        guestsRoot?.querySelectorAll<HTMLButtonElement>(
          '[data-guests-filter-group]'
        ) ?? []
      );
      expect(filterButtons.length).toBeGreaterThanOrEqual(3);
      for (const btn of filterButtons) {
        expect(btn.className).toContain('min-h-12');
        expect(['true', 'false']).toContain(btn.getAttribute('aria-pressed'));
      }

      // R3 & I3: Seção #como-chegar real em Ouro Branco - AL sem praça inventada e link seguro para Google Maps
      const comoChegar = main.querySelector('section#como-chegar');
      expect(comoChegar).not.toBeNull();
      expect(comoChegar?.textContent).toMatch(/Ouro Branco/i);
      expect(comoChegar?.textContent).toMatch(/Alto Sert[aã]o Alagoano/i);
      expect(comoChegar?.textContent).toMatch(/AL-130/i);
      expect(comoChegar?.textContent).toMatch(/Santana do Ipanema/i);
      expect(comoChegar?.textContent).toMatch(/Maravilha/i);
      expect(comoChegar?.textContent).toMatch(/gratuit/i);

      const mapsLink = comoChegar?.querySelector<HTMLAnchorElement>(
        'a[href*="google.com/maps"]'
      );
      expect(mapsLink).not.toBeNull();
      expect(mapsLink?.getAttribute('href')).toBe(
        'https://www.google.com/maps/search/?api=1&query=Ouro+Branco,+AL'
      );
      expect(mapsLink?.getAttribute('target')).toBe('_blank');
      expect(mapsLink?.getAttribute('rel')).toContain('noopener');
      expect(mapsLink?.getAttribute('rel')).toContain('noreferrer');

      // I3: Todo link externo target="_blank" na página deve incluir rel="noopener noreferrer"
      const externalLinks = Array.from(
        document.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')
      );
      expect(externalLinks.length).toBeGreaterThanOrEqual(1);
      for (const link of externalLinks) {
        const rel = link.getAttribute('rel') ?? '';
        expect(rel).toContain('noopener');
        expect(rel).toContain('noreferrer');
      }

      // R3, R5, E2, I2: Seção #faq com <details> e <summary> nativos (FaqAccordion)
      const faqSection = main.querySelector('section#faq');
      expect(faqSection).not.toBeNull();
      const faqDetails = Array.from(faqSection?.querySelectorAll('details') ?? []);
      expect(faqDetails).toHaveLength(FAQ_ITEMS.length);
      expect(
        within(faqSection as HTMLElement).getByText(
          /O Encontro Cultural de Ouro Branco é gratuito e aberto para famílias\?/i
        )
      ).toBeTruthy();

      // I1: Zero botões mortos de ingresso, zero button dentro de a, zero style inline, zero conteúdo proibido
      expect(html).not.toMatch(/Comprar Ingressos|Garantir Ingresso/i);
      expect(document.querySelectorAll('a button')).toHaveLength(0);
      expect(document.querySelectorAll('[style]')).toHaveLength(0);
      expect(document.body.className).toContain('overflow-x-clip');
      expect(hasForbiddenContent(html)).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('renderiza corretamente o estado edicao_anunciada quando data e inscrição oficiais estão confirmadas (R3, I3)', async () => {
    const announcedStatus = validateEventStatus({
      state: 'edicao_anunciada',
      nextEditionNumber: 5,
      confirmedDateIso: '2027-01-17',
      registrationUrl: 'https://encontroculturalob.com.br/inscricoes',
      badgeLabel: '5ª Edição Confirmada • Ouro Branco - AL',
      headline: '5º Encontro Cultural de Ouro Branco',
      subheadline:
        'Breaking 1vs1, 2vs2, Batalha Kids, Free Step e Cyphers no Sertão Alagoano.',
      locationName: 'Quadra Coberta de Ouro Branco - AL',
      cityState: 'Ouro Branco - AL',
      ctaPrimary: {
        label: 'Fazer inscrição gratuita',
        href: 'https://encontroculturalob.com.br/inscricoes',
      },
    });

    const { getByRole, cleanup } = await renderAstro(ProgramacaoPage, {
      props: { status: announcedStatus },
    });

    try {
      const main = getByRole('main');
      expect(main.textContent).toContain('5ª Edição');
      expect(main.textContent).toContain('17 de janeiro de 2027');
      expect(main.textContent).toContain('Quadra Coberta de Ouro Branco - AL');

      const regLink = main.querySelector<HTMLAnchorElement>(
        'a[href="https://encontroculturalob.com.br/inscricoes"]'
      );
      expect(regLink).not.toBeNull();
      expect(regLink?.getAttribute('target')).toBe('_blank');
      expect(regLink?.getAttribute('rel')).toContain('noopener');
      expect(regLink?.getAttribute('rel')).toContain('noreferrer');
    } finally {
      await cleanup();
    }
  });

  it('garante zero cores hex hardcoded e zero style inline no fonte de programacao.astro', () => {
    const source = fs.readFileSync(programacaoPagePath, 'utf-8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\bstyle\s*=/i);
  });
});
