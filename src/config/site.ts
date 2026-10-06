/**
 * Site-wide settings. The `design` block is what visitors see in production;
 * the dev control panel only overrides it locally (or on a preview deploy
 * with PUBLIC_SHOW_DESIGN_PANEL=true).
 */
export const THEMES = ['museum', 'earth', 'hybrid'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_LABELS: Record<Theme, string> = {
  museum: 'Museum',
  earth: 'California Earth',
  hybrid: 'Hybrid',
};

export const site = {
  name: 'Laury',
  title: 'Laury — Abstract Paintings',
  description:
    'Expressive abstract paintings by Laury, made intuitively from feeling and the forests and deserts of California.',
  email: 'studio@artbylaury.com',
  location: 'California',
  instagram: 'https://instagram.com/',

  // ▼ Production defaults. Change these once a direction is chosen.
  design: {
    theme: 'hybrid' as Theme,
    motion: true,
  },

  nav: [
    { href: '/works', label: 'Works' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ],
};
