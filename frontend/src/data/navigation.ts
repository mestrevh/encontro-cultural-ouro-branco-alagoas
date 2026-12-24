export type NavIcon = 'home' | 'battle' | 'archive' | 'calendar' | 'info';

export interface NavChildItem {
  readonly label: string;
  readonly href: string;
}

export interface NavItem {
  readonly label: string;
  readonly bottomNavLabel?: string;
  readonly href: string;
  readonly activePrefix?: string;
  readonly icon: NavIcon;
  readonly showInHeader: boolean;
  readonly showInBottomNav: boolean;
  readonly children?: readonly NavChildItem[];
}

export interface BottomNavItem {
  readonly label: string;
  readonly href: string;
  readonly activePrefix?: string;
  readonly icon: NavIcon;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    label: 'Início',
    href: '/',
    icon: 'home',
    showInHeader: true,
    showInBottomNav: true,
  },
  {
    label: 'Modalidades',
    href: '/modalidades',
    icon: 'battle',
    showInHeader: true,
    showInBottomNav: true,
  },
  {
    label: 'História',
    href: '/historia/2017',
    activePrefix: '/historia',
    icon: 'archive',
    showInHeader: true,
    showInBottomNav: true,
    children: [
      { label: '2017', href: '/historia/2017' },
      { label: '2018', href: '/historia/2018' },
      { label: '2019', href: '/historia/2019' },
      { label: '2020', href: '/historia/2020' },
      { label: 'Próxima Edição', href: '/historia/proxima-edicao' },
    ],
  },
  {
    label: 'Programação',
    bottomNavLabel: 'Info',
    href: '/programacao',
    icon: 'info',
    showInHeader: true,
    showInBottomNav: true,
  },
  {
    label: 'Sobre',
    href: '/sobre',
    icon: 'calendar',
    showInHeader: true,
    showInBottomNav: false,
  },
] as const;

export const HEADER_NAV_ITEMS: readonly NavItem[] = NAV_ITEMS.filter(
  (item) => item.showInHeader
);

export const BOTTOM_NAV_ITEMS: readonly BottomNavItem[] = NAV_ITEMS.filter(
  (item) => item.showInBottomNav
).map((item) => ({
  label: item.bottomNavLabel ?? item.label,
  href: item.href,
  activePrefix: item.activePrefix,
  icon: item.icon,
}));

export const FOOTER_NAV_ITEMS: readonly NavItem[] = NAV_ITEMS;

export function normalizePathname(pathname: string): string {
  const withoutQuery = pathname.split(/[?#]/)[0] ?? '/';
  if (withoutQuery === '' || withoutQuery === '/') {
    return '/';
  }
  const withLeadingSlash = withoutQuery.startsWith('/')
    ? withoutQuery
    : `/${withoutQuery}`;
  return withLeadingSlash.replace(/\/+$/, '') || '/';
}

/**
 * Determina se um item de navegação está ativo para o pathname atual,
 * suportando subrotas (ex: /historia/2019 ativa /historia) sem falso positivo em /.
 */
export function isActiveNavPath(
  currentPathname: string,
  itemHref: string
): boolean {
  const normalizedCurrent = normalizePathname(currentPathname);
  const normalizedHref = normalizePathname(itemHref);

  if (normalizedHref === '/') {
    return normalizedCurrent === '/';
  }

  return (
    normalizedCurrent === normalizedHref ||
    normalizedCurrent.startsWith(`${normalizedHref}/`)
  );
}
