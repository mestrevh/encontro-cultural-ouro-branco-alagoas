import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import { validateEventStatus } from '@/data/event-status';
import type { ScheduleSlot } from '@/data/schedule';
import ProgramacaoPage from '../programacao.astro';

const programacaoPagePath = path.resolve(__dirname, '../programacao.astro');

describe('SPEC 08 — T5: Página /programacao 100% Dark Street e Radicalmente Enxuta (R6b, R6c, E5, I6, I7)', () => {
  it('renderiza exatamente 1 <h1> em modo acervo_preparacao com frase objetiva "em breve", CTA discreto para /acervo, ZERO grade simulada e ZERO bg-lambe', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(ProgramacaoPage);

    try {
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.title).toMatch(/Programa[cç][aã]o/i);
      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');

      // Exatamente um <h1>
      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/Programa[cç][aã]o/i);

      // R6c / I7: 100% Dark Street — ZERO bg-lambe
      expect(html).not.toContain('bg-lambe');

      // R6b / E5 / I6: Apenas frase direta informando que haverá mais informações em breve, SEM grade simulada nem blocos prolixos
      expect(main.textContent).toMatch(
        /em breve.*mais informa[cç][oõ]es.*programa[cç][aã]o|mais informa[cç][oõ]es.*programa[cç][aã]o.*em breve/i
      );
      expect(main.querySelector('ol')).toBeNull();
      expect(main.querySelector('[data-guests-root]')).toBeNull();
      expect(main.textContent).not.toMatch(/Grade de Referência|14:00|15:00/i);

      // CTA discreto para explorar o Arquivo Vivo
      const archiveLink = main.querySelector<HTMLAnchorElement>('a[href="/historia/2017"]');
      expect(archiveLink).not.toBeNull();
      expect(archiveLink?.className).toContain('min-h-12');

      // JSON-LD WebPage limpo no estado acervo_preparacao (sem startDate nem areaServed)
      const jsonLdScript = document.querySelector('script[type="application/ld+json"]');
      const parsedJsonLd = JSON.parse(jsonLdScript?.textContent ?? '{}');
      expect(parsedJsonLd['@type']).toBe('WebPage');
      expect(parsedJsonLd.startDate).toBeUndefined();
      expect(parsedJsonLd.areaServed).toBeUndefined();

      // Invariantes de integridade e acessibilidade
      expect(html).not.toMatch(/Comprar Ingressos|Garantir Ingresso/i);
      expect(document.querySelectorAll('a button')).toHaveLength(0);
      expect(document.querySelectorAll('[style]')).toHaveLength(0);
      expect(document.body.className).toContain('overflow-x-clip');
      expect(hasForbiddenContent(html)).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('renderiza corretamente o estado edicao_anunciada em 100% Dark Street quando data e inscrição oficiais estão confirmadas', async () => {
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

    const { getByRole, document, html, cleanup } = await renderAstro(ProgramacaoPage, {
      props: { status: announcedStatus },
    });

    try {
      expect(html).not.toContain('bg-lambe');
      const main = getByRole('main');
      expect(main.textContent).toContain('5ª Edição');
      expect(main.textContent).toContain('17 de janeiro de 2027');
      expect(main.textContent).toContain('Quadra Coberta de Ouro Branco - AL');

      // SPEC 12 R3: slots padrão têm confirmed: false -> exibe mensagem honesta sem vazar horários não confirmados
      expect(main.querySelector('ol')).toBeNull();
      expect(main.textContent).toContain(
        'Horários detalhados serão publicados em breve.'
      );

      // SPEC 12 R2: JSON-LD Event válido com startDate e isAccessibleForFree
      const jsonLdScript = document.querySelector('script[type="application/ld+json"]');
      const parsedJsonLd = JSON.parse(jsonLdScript?.textContent ?? '{}');
      expect(parsedJsonLd['@type']).toBe('Event');
      expect(parsedJsonLd.startDate).toBe('2027-01-17');
      expect(parsedJsonLd.isAccessibleForFree).toBe(true);
      expect(parsedJsonLd.location?.address?.addressLocality).toBe('Ouro Branco');
      expect(parsedJsonLd.organizer?.['@type']).toBe('Organization');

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

  it('SPEC 12 — R3: em edicao_anunciada, renderiza somente slots com confirmed: true', async () => {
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

    const mixedSlots: readonly ScheduleSlot[] = [
      {
        id: 'abertura-confirmada',
        dayLabel: 'Dia Oficial',
        startTime: '15:00',
        endTime: '16:00',
        title: 'Credenciamento Oficial Confirmado',
        category: 'abertura',
        description: 'Recepção oficial das crews e aquecimento na quadra.',
        confirmed: true,
      },
      {
        id: 'slot-rascunho',
        dayLabel: 'Dia Oficial',
        startTime: '18:00',
        title: 'Horário Ainda Não Confirmado',
        category: 'batalha',
        description: 'Este item não confirmado não pode vazar para o HTML.',
        confirmed: false,
      },
    ];

    const { getByRole, cleanup } = await renderAstro(ProgramacaoPage, {
      props: { status: announcedStatus, slots: mixedSlots },
    });

    try {
      const main = getByRole('main');
      const items = main.querySelectorAll('ol li');
      expect(items).toHaveLength(1);
      expect(main.textContent).toContain('Credenciamento Oficial Confirmado');
      expect(main.textContent).not.toContain('Horário Ainda Não Confirmado');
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
