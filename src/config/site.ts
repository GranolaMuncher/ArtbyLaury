/**
 * Site-wide settings.
 */
export const site = {
  name: 'Laury',
  title: 'Laury — Abstract Paintings',
  description:
    'Expressive abstract paintings by Laury, made intuitively from feeling and the forests and deserts of California.',
  email: 'studio@artbylaury.com',
  location: 'California',
  instagram: 'https://instagram.com/',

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
