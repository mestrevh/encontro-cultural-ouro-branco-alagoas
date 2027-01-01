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

export const PIX_CONFIG = {
  key: 'viih.torugo@gmail.com',
  keyType: 'E-mail',
  merchantName: 'ENCONTRO CULTURAL OB',
  merchantCity: 'OURO BRANCO',
  description: 'Apoio 5a Edicao',
} as const;

export const PIX_SUGGESTED_AMOUNTS = [
  { label: 'Livre', value: 0 },
  { label: 'R$ 10', value: 10 },
  { label: 'R$ 20', value: 20 },
  { label: 'R$ 50', value: 50 },
] as const;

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
 * Adicione novos registros reais no formato:
 * { id: 'slug', handle: '@usuario', href: 'https://www.instagram.com/usuario/' }
 */
export const SUPPORTERS_PIX: readonly SupporterItem[] = [];
