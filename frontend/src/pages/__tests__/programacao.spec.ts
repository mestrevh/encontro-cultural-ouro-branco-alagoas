import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderAstro } from '@/test/render-astro';
import { hasForbiddenContent } from '@/lib/media-catalog';
import { validateEventStatus } from '@/data/event-status';
import type { ScheduleSlot } from '@/data/schedule';
import ProgramacaoPage from '../programacao.astro';

const programacaoPagePath = path.resolve(__dirname, '../programacao.astro');

describe('SPEC 20 — T2: Página /programacao estilo cartaz hora a hora (R3, I1, I3)', () => {
  it('renderiza exatamente 1 <h1>, grade hora a hora 08h–17h com aviso de previsão, JSON-LD WebPage e links para /modalidades e /historia', async () => {
    const { getAllByRole, getByRole, document, html, cleanup } =
      await renderAstro(ProgramacaoPage);

    try {
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.title).toMatch(/Programa[cç][aã]o/i);
      const main = getByRole('main');
      expect(main.id).toBe('conteudo-principal');

      const h1s = getAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0].textContent).toMatch(/Programa[cç][aã]o/i);

      expect(html).not.toContain('bg-lambe');
      expect(html).not.toMatch(/\bECOB\b/);

      expect(main.textContent).toMatch(/Previs[aã]o/i);
      expect(main.textContent).toMatch(/sujeitos a confirma[cç][aã]o/i);
      expect(main.textContent).toMatch(/8h da Manh[ãa]/i);
      expect(main.textContent).toMatch(/12h.*Pausa/i);
      expect(main.textContent).toMatch(/5h da Tarde/i);
      expect(main.textContent).toContain('Breaking 1vs1');
      expect(main.textContent).toContain('Breaking 2vs2');
      expect(main.querySelector('time')).toBeNull();

      const historiaLink = main.querySelector<HTMLAnchorElement>('a[href="/historia"]');
      expect(historiaLink).not.toBeNull();
      expect(historiaLink?.className).toContain('min-h-12');
      expect(main.querySelector('a[href="/historia/proxima-edicao"]')).toBeNull();

      const jsonLdScript = document.querySelector('script[type="application/ld+json"]');
      const parsedJsonLd = JSON.parse(jsonLdScript?.textContent ?? '{}');
      expect(parsedJsonLd['@type']).toBe('WebPage');
      expect(parsedJsonLd.startDate).toBeUndefined();

      expect(html).not.toMatch(/Comprar Ingressos|Garantir Ingresso/i);
      expect(document.querySelectorAll('a button')).toHaveLength(0);
      expect(document.querySelectorAll('[style]')).toHaveLength(0);
      expect(document.body.className).toContain('overflow-x-clip');
      expect(hasForbiddenContent(html)).toBe(false);
    } finally {
      await cleanup();
    }
  });

  it('renderiza corretamente o estado edicao_anunciada com JSON-LD Event e somente slots confirmed: true', async () => {
    const announcedStatus = validateEventStatus({
      state: 'edicao_anunciada',
      nextEditionNumber: 5,
      confirmedDateIso: '2027-01-17',
      registrationUrl: 'https://inscricoes.encontroculturalob.com.br',
      badgeLabel: '5ª Edição Confirmada • Ouro Branco - AL',
      headline: '5ª Edição — Batalha de Ouro',
      subheadline:
        'Breaking 1vs1 e Breaking 2vs2 na Quadra Poliesportiva de Ouro Branco - AL.',
      locationName: 'Quadra Poliesportiva de Ouro Branco - AL',
      cityState: 'Ouro Branco - AL',
      ctaPrimary: {
        label: 'Fazer inscrição gratuita',
        href: 'https://inscricoes.encontroculturalob.com.br',
      },
    });

    const mixedSlots: readonly ScheduleSlot[] = [
      {
        id: 'abertura-confirmada',
        dayLabel: 'Dia Oficial',
        period: 'manha',
        timeLabel: '08h',
        startTime: '08:00',
        title: 'Cypher Oficial Confirmada',
        category: 'cypher',
        description: 'Recepção oficial das crews e aquecimento na quadra.',
        confirmed: true,
      },
      {
        id: 'slot-rascunho',
        dayLabel: 'Dia Oficial',
        period: 'tarde',
        timeLabel: '16h',
        startTime: '16:00',
        title: 'Horário Ainda Não Confirmado',
        category: 'batalha',
        description: 'Este item não confirmado não pode vazar para o HTML.',
        confirmed: false,
      },
    ];

    const { getByRole, document, html, cleanup } = await renderAstro(
      ProgramacaoPage,
      {
        props: { status: announcedStatus, slots: mixedSlots },
      }
    );

    try {
      expect(html).not.toContain('bg-lambe');
      expect(html).not.toMatch(/\bECOB\b/);
      const main = getByRole('main');
      expect(main.textContent).toContain('17 de janeiro de 2027');
      expect(main.textContent).toContain('Cypher Oficial Confirmada');
      expect(main.textContent).not.toContain('Horário Ainda Não Confirmado');

      const jsonLdScript = document.querySelector('script[type="application/ld+json"]');
      const parsedJsonLd = JSON.parse(jsonLdScript?.textContent ?? '{}');
      expect(parsedJsonLd['@type']).toBe('Event');
      expect(parsedJsonLd.startDate).toBe('2027-01-17');
      expect(parsedJsonLd.isAccessibleForFree).toBe(true);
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
