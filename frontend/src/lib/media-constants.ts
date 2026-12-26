export const VALID_EDITION_YEARS = [2017, 2018, 2019, 2020] as const;
export type EditionYear = (typeof VALID_EDITION_YEARS)[number];

export const GALLERY_TAGS = [
  'breaking',
  '1vs1',
  '2vs2',
  'kids',
  'cypher',
  'free-step',
  'bastidores',
  'comunidade',
  'identidade',
] as const;
export type GalleryTag = (typeof GALLERY_TAGS)[number];

export const EDITION_STORY_STATUSES = [
  'rascunho_base',
  'historia_completa',
] as const;
export type EditionStoryStatus = (typeof EDITION_STORY_STATUSES)[number];
