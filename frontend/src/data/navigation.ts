export type NavIcon = 'home' | 'battle' | 'archive' | 'calendar' | 'info';

export interface NavItem {
  readonly label: string;
  readonly bottomNavLabel?: string;
  readonly href: string;
  readonly activePrefix?: string;
  readonly icon: NavIcon;
  readonly showInHeader: boolean;
  readonly showInBottomNav: boolean;
}

export interface BottomNavItem {
  readonly label: string;
  readonly href: string;
  readonly activePrefix?: string;
  readonly icon: NavIcon;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    label: '5ª Edição',
    href: '/',
    icon: 'home',
    showInHeader: true,
    showInBottomNav: true,
  },
  {
    label: 'Programação',
    href: '/programacao',
    icon: 'calendar',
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
    href: '/historia',
    activePrefix: '/historia',
    icon: 'archive',
    showInHeader: true,
    showInBottomNav: true,
  },
  {
    label: 'Sobre',
    href: '/sobre',
    icon: 'info',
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
