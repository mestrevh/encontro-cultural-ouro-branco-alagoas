import { z } from 'astro/zod';

export const EDITION_THEME_KEYS = [
  '5a-edicao',
  '2017',
  '2018',
  '2019',
  '2020',
] as const;

export const HISTORICAL_EDITION_THEME_KEYS = [
  '2017',
  '2018',
  '2019',
  '2020',
] as const;

export type EditionThemeKey = (typeof EDITION_THEME_KEYS)[number];
export type HistoricalEditionThemeKey =
  (typeof HISTORICAL_EDITION_THEME_KEYS)[number];

export const PRINCIPAL_EDITION_THEME: EditionThemeKey = '5a-edicao';

const hslColorSchema = z
  .string()
  .regex(/^hsl\(\d{1,3}\s+\d{1,3}%\s+\d{1,3}%\)$/, {
    message: 'Cor deve usar o formato HSL semântico hsl(H S% L%).',
  });

export const editionPaletteTokensSchema = z.object({
  asfalto: hslColorSchema,
  pedra: hslColorSchema,
  grafite: hslColorSchema,
  algodao: hslColorSchema,
  poeira: hslColorSchema,
  ouro: hslColorSchema,
  terracota: hslColorSchema,
  mandacaru: hslColorSchema,
  tinta: hslColorSchema,
  barroEscuro: hslColorSchema,
});

export const editionPaletteSchema = z.object({
  themeKey: z.enum(EDITION_THEME_KEYS),
  editionNumber: z.number().int().min(1).max(5),
  year: z.number().int().min(2017).max(2020).optional(),
  name: z.string().trim().min(5),
  inspiration: z.string().trim().min(10),
  isPrincipal: z.boolean(),
  tokens: editionPaletteTokensSchema,
});

export type EditionPaletteTokens = z.infer<typeof editionPaletteTokensSchema>;
export type EditionPalette = z.infer<typeof editionPaletteSchema>;

export const EDITION_PALETTES: Record<EditionThemeKey, EditionPalette> = {
  '5a-edicao': editionPaletteSchema.parse({
    themeKey: '5a-edicao',
    editionNumber: 5,
    name: 'Batalha de Ouro — Sertão Encontra a Rua',
    inspiration:
      'Identidade oficial da 5ª Edição — Batalha de Ouro (capa-proxima-edicao.jpg)',
    isPrincipal: true,
    tokens: {
      asfalto: 'hsl(40 11% 5%)',
      pedra: 'hsl(36 11% 9%)',
      grafite: 'hsl(36 13% 15%)',
      algodao: 'hsl(42 41% 94%)',
      poeira: 'hsl(38 16% 69%)',
      ouro: 'hsl(42 91% 57%)',
      terracota: 'hsl(16 86% 58%)',
      mandacaru: 'hsl(83 78% 55%)',
      tinta: 'hsl(40 10% 6%)',
      barroEscuro: 'hsl(14 80% 40%)',
    },
  }),
  '2017': editionPaletteSchema.parse({
    themeKey: '2017',
    editionNumber: 1,
    year: 2017,
    name: 'Quadra Turquesa & Selo Carmim',
    inspiration:
      'Estrutura turquesa da quadra e contorno vermelho do selo original de 2017 (2017/principal.jpg)',
    isPrincipal: false,
    tokens: {
      asfalto: 'hsl(194 20% 6%)',
      pedra: 'hsl(194 18% 10%)',
      grafite: 'hsl(194 18% 18%)',
      algodao: 'hsl(190 25% 94%)',
      poeira: 'hsl(192 14% 70%)',
      ouro: 'hsl(188 74% 52%)',
      terracota: 'hsl(354 84% 62%)',
      mandacaru: 'hsl(162 68% 50%)',
      tinta: 'hsl(194 25% 6%)',
      barroEscuro: 'hsl(354 76% 42%)',
    },
  }),
  '2018': editionPaletteSchema.parse({
    themeKey: '2018',
    editionNumber: 2,
    year: 2018,
    name: 'Cartaz Solar & Silhueta',
    inspiration:
      'Amarelo solar vibrante, silhuetas escuras e destaque vermelho do cartaz de 2018 (2018/cartaz-2018.jpg)',
    isPrincipal: false,
    tokens: {
      asfalto: 'hsl(48 16% 5%)',
      pedra: 'hsl(48 14% 9%)',
      grafite: 'hsl(48 16% 17%)',
      algodao: 'hsl(52 50% 95%)',
      poeira: 'hsl(48 18% 71%)',
      ouro: 'hsl(52 96% 56%)',
      terracota: 'hsl(8 90% 60%)',
      mandacaru: 'hsl(95 76% 54%)',
      tinta: 'hsl(48 20% 6%)',
      barroEscuro: 'hsl(8 82% 42%)',
    },
  }),
  '2019': editionPaletteSchema.parse({
    themeKey: '2019',
    editionNumber: 3,
    year: 2019,
    name: 'Noite Neon & Conexão Nordeste',
    inspiration:
      'Fundo noturno com plateia em verde/ciano neon e tipografia rubra do cartaz de 2019 (2019/cartaz-2019.jpg)',
    isPrincipal: false,
    tokens: {
      asfalto: 'hsl(162 18% 5%)',
      pedra: 'hsl(162 16% 9%)',
      grafite: 'hsl(162 16% 17%)',
      algodao: 'hsl(155 24% 94%)',
      poeira: 'hsl(158 14% 70%)',
      ouro: 'hsl(154 82% 52%)',
      terracota: 'hsl(348 88% 62%)',
      mandacaru: 'hsl(182 78% 54%)',
      tinta: 'hsl(162 28% 6%)',
      barroEscuro: 'hsl(348 78% 42%)',
    },
  }),
  '2020': editionPaletteSchema.parse({
    themeKey: '2020',
    editionNumber: 4,
    year: 2020,
    name: 'Arte & Cultura na Kebrada',
    inspiration:
      'Vermelho vibrante, branco pincelado e amarelo dos horários nos cartazes de 2020 (2020/cartaz-2020.jpg e 2020/programacao-2020.jpg)',
    isPrincipal: false,
    tokens: {
      asfalto: 'hsl(356 22% 6%)',
      pedra: 'hsl(356 20% 10%)',
      grafite: 'hsl(356 20% 18%)',
      algodao: 'hsl(0 25% 96%)',
      poeira: 'hsl(356 14% 72%)',
      ouro: 'hsl(357 90% 63%)',
      terracota: 'hsl(48 96% 58%)',
      mandacaru: 'hsl(14 90% 62%)',
      tinta: 'hsl(356 30% 6%)',
      barroEscuro: 'hsl(357 78% 44%)',
    },
  }),
};

export const EDITION_PALETTE_LIST: readonly EditionPalette[] =
  EDITION_THEME_KEYS.map((key) => EDITION_PALETTES[key]);

export function isEditionThemeKey(value: string): value is EditionThemeKey {
  return (EDITION_THEME_KEYS as readonly string[]).includes(value);
}

export function getEditionPalette(
  themeKey: EditionThemeKey = PRINCIPAL_EDITION_THEME
): EditionPalette {
  return EDITION_PALETTES[themeKey] ?? EDITION_PALETTES[PRINCIPAL_EDITION_THEME];
}