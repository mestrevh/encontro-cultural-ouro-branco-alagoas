import type { ImageMetadata } from 'astro';

export interface SponsorMarqueeItem {
  readonly id: string;
  readonly name: string;
  readonly slotLabel: string;
  readonly logo?: ImageMetadata;
  readonly logoAlt?: string;
  readonly href?: string;
}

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
