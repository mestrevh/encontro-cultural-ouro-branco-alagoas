export interface SponsorshipSlot {
  readonly index: string;
  readonly tier: string;
  readonly availabilityLabel: string;
  readonly title: string;
  readonly description: string;
}

export const UPCOMING_THEME = {
  editionTitle: 'Batalha de Ouro',
  tagline: 'Uma Lenda Nunca Morre',
  fullTheme: 'Batalha de Ouro — Uma Lenda Nunca Morre',
  tributeName: 'Aílon Silva',
  subtitle:
    'O próximo capítulo do Encontro Cultural de Ouro Branco - AL honra a memória, a arte e o legado de quem construiu a cultura urbana no Sertão Alagoano.',
  tributeDescription:
    'Com o tema "Batalha de Ouro — Uma Lenda Nunca Morre", a próxima edição presta homenagem eterna a Aílon Silva e reúne Breaking, Free Step, Cyphers e Cultura Hip Hop de forma aberta e gratuita para Ouro Branco e todo o Nordeste.',
  instagramPostUrl: 'https://www.instagram.com/p/CL5khYRBew8/',
  emblemAlt:
    'Brasão oficial Encontro Cultural — Batalha de Ouro — Ouro Branco, Alagoas',
  tributeArtworkAlt:
    'Arte oficial Batalha de Ouro — Uma Lenda Nunca Morre, homenagem a Aílon Silva com asas',
} as const;

export const HISTORICAL_SUPPORTERS_2018: readonly string[] = [
  'Extilo Extremo',
  'Ouro Mercado',
  'Mercado São Luiz',
  'GG-Construções',
  'Lanchonete Doce Delícia',
  'Dário Frutas e Verduras',
  'Aky-Games',
  'Denis Cabeleireiro',
  'Brandão Supermercado',
  'Mercadinho Compre Bem',
] as const;

export const INSTITUTIONAL_SUPPORT_2020 =
  'Prefeitura Municipal de Ouro Branco' as const;

export const SPONSORSHIP_SLOTS: readonly SponsorshipSlot[] = [
  {
    index: '01',
    tier: 'Apoio Master',
    availabilityLabel: 'Espaço aberto',
    title: 'Patrocínio Batalha de Ouro',
    description:
      'Espaço reservado para apoiador principal da próxima edição, com presença na identidade visual, cartaz oficial e portal do Encontro Cultural de Ouro Branco - Alagoas.',
  },
  {
    index: '02',
    tier: 'Comércio Local',
    availabilityLabel: 'Espaço aberto',
    title: 'Parceiros de Ouro Branco - AL',
    description:
      'Espaço dedicado aos comércios e empreendedores locais que mantêm o Encontro Cultural 100% gratuito e aberto às famílias.',
  },
  {
    index: '03',
    tier: 'Premiação & Estrutura',
    availabilityLabel: 'Espaço aberto',
    title: 'Troféus, Som & Batalhas',
    description:
      'Apoio direto para premiação das modalidades, equipamentos de som, DJ e estrutura da quadra para crews visitantes.',
  },
  {
    index: '04',
    tier: 'Institucional & Mídia',
    availabilityLabel: 'Espaço aberto',
    title: 'Cultura & Cobertura Oficial',
    description:
      'Espaço aberto para parcerias institucionais, divulgação regional e registro fotográfico/audiovisual do Sertão Alagoano.',
  },
] as const;
