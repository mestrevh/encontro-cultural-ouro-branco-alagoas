import type { ImageMetadata } from 'astro';

export interface SponsorMarqueeItem {
  readonly id: string;
  readonly name: string;
  readonly slotLabel: string;
  readonly logo?: ImageMetadata;
  readonly logoAlt?: string;
  readonly href?: string;
}

export interface SupporterItem {
  readonly id: string;
  readonly handle: string;
  readonly href?: string;
}

export type SupporterEntry = string | SupporterItem;

function slugifySupporterId(value: string): string {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'apoiador';
}

export function normalizeSupporterItem(entry: SupporterEntry): SupporterItem {
  if (typeof entry !== 'string') {
    return {
      id: entry.id || slugifySupporterId(entry.handle),
      handle: entry.handle.trim(),
      ...(entry.href ? { href: entry.href.trim() } : {}),
    };
  }

  const trimmed = entry.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const firstSegment = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
      const cleanSegment = firstSegment.replace(/^@+/, '');
      const handle = cleanSegment
        ? `@${cleanSegment}`
        : parsed.hostname.replace(/^www\./i, '');

      return {
        id: slugifySupporterId(cleanSegment || handle),
        handle,
        href: parsed.toString(),
      };
    } catch {
      // Fallback para texto simples se a URL estiver malformada
    }
  }

  return {
    id: slugifySupporterId(trimmed),
    handle: trimmed,
  };
}

export const PIX_CONFIG = {
  key: 'viih.torugo@gmail.com',
  merchantName: 'ENCONTRO CULTURAL OB',
  merchantCity: 'OURO BRANCO',
  description: 'Apoio 5a Edicao',
  fixedAmount: 10,
} as const;

export const SPONSOR_SLOTS: readonly SponsorMarqueeItem[] = [
  {
    id: 'cota-master',
    name: 'Apoio Master',
    slotLabel: 'Sua logo aqui',
  },
  {
    id: 'cota-comercio',
    name: 'Comércio Local',
    slotLabel: 'Sua logo aqui',
  },
  {
    id: 'cota-premiacao',
    name: 'Premiação',
    slotLabel: 'Sua logo aqui',
  },
  {
    id: 'cota-som-estrutura',
    name: 'Som & Estrutura',
    slotLabel: 'Sua logo aqui',
  },
  {
    id: 'cota-midia',
    name: 'Mídia & Cobertura',
    slotLabel: 'Sua logo aqui',
  },
  {
    id: 'cota-parceiro-cultural',
    name: 'Parceiro Cultural',
    slotLabel: 'Sua logo aqui',
  },
];

/**
 * Lista real de apoiadores via Pix exibidos na fita amarela.
 * Basta colocar o link do Instagram (ex.: 'https://www.instagram.com/mestrevh/')
 * ou apenas o nome se não tiver link (ex.: 'Maria Silva').
 */
export const SUPPORTERS_PIX: readonly SupporterEntry[] = [
  'https://www.instagram.com/mestrevh/',
];
