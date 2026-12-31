export interface SiteMetadata {
  readonly name: string;
  readonly shortName: 'ECOB';
  readonly city: 'Ouro Branco';
  readonly state: 'AL';
  readonly region: 'Sertão de Alagoas';
  readonly country: 'BR';
  readonly locale: 'pt_BR';
  readonly language: 'pt-BR';
  readonly url: string;
  readonly defaultTitle: string;
  readonly defaultDescription: string;
  readonly defaultOgImage: string;
  readonly instagramUrl?: string;
  readonly youtubeUrl?: string;
  readonly whatsappUrl?: string;
  readonly email?: string;
}

/**
 * Metadados oficiais do ECOB (Verdade Cultural):
 * - Apenas o Instagram oficial (@encontro_cultural_ob) está confirmado e publicado.
 * - WhatsApp e e-mail permanecem indefinidos até confirmação oficial do organizador.
 */
export const SITE_METADATA: SiteMetadata = {
  name: 'Encontro Cultural de Ouro Branco',
  shortName: 'ECOB',
  city: 'Ouro Branco',
  state: 'AL',
  region: 'Sertão de Alagoas',
  country: 'BR',
  locale: 'pt_BR',
  language: 'pt-BR',
  url: 'https://encontroculturalob.com.br',
  defaultTitle: 'Encontro Cultural de Ouro Branco - AL',
  defaultDescription:
    'Portal oficial e Arquivo Vivo do Encontro Cultural de Ouro Branco - Alagoas. Breaking, Free Step, Cyphers e Cultura Hip Hop no coração do Sertão Alagoano.',
  defaultOgImage: '/favicon.svg',
  instagramUrl: 'https://www.instagram.com/encontro_cultural_ob/',
  youtubeUrl: 'https://www.youtube.com/@encontroculturalob7594',
  whatsappUrl: undefined,
  email: undefined,
};
