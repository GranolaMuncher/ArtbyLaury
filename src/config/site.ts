/**
 * Site-wide settings.
 */
export const site = {
  name: 'Laury',
  title: 'Laury — Abstract Paintings',
  description:
    'Expressive abstract paintings by Laury, made intuitively from feeling and the forests and deserts of California.',
  email: 'studio@artbylaury.com',
  // Print claims (damage, faults, lost parcels). An alias on the studio's Google Workspace account; claims are passed on to Creativehub.
  printsEmail: 'prints@artbylaury.com',
  location: 'California',
  instagram: 'https://instagram.com/',

  // Umami Cloud (cookieless analytics). Not secret: it's in every page's source.
  umamiWebsiteId: '2be3b24c-cd7b-4327-a168-1197dfd3f4ba',

  // Animation on or off for everyone (visitors who ask for reduced motion
  // always get the calm version).
  design: {
    motion: true,
  },

  // Header: left and right of the centred wordmark (White Cube layout).
  navLeft: [
    { href: '/works', label: 'Works' },
    { href: '/collections', label: 'Collections' },
  ],
  navRight: [
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ],
};
