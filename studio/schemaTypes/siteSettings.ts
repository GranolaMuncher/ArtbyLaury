import { defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'heroImage',
      title: 'Home hero image',
      type: 'image',
      options: { hotspot: true },
      description:
        'Fills the top of the home page, edge to edge. Use a wide (landscape) photo, at least 2400 px across. Set the hotspot to keep the important part in view on phones.',
      fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string', description: 'Describe the image for screen readers.' })],
    }),
    defineField({
      name: 'heroShowText',
      title: 'Show text over the hero image',
      type: 'boolean',
      initialValue: true,
      description: 'Shows the artist’s name and the homepage tagline at the bottom left.',
    }),
    defineField({
      name: 'welcomeText',
      title: 'Welcome message',
      type: 'string',
      placeholder: 'Abstract paintings by Laury',
      description: 'The short line under “Welcome” on the blurred screen visitors see first. Click Enter to clear it.',
    }),
    defineField({
      name: 'featuredCollection',
      title: 'Homepage collection',
      type: 'reference',
      to: [{ type: 'collection' }],
      description: 'Not shown at the moment: the home page is a splash page. Kept for a future “Now showing” feature.',
    }),
    defineField({ name: 'contactEmail', title: 'Contact email', type: 'string', initialValue: 'studio@artbylaury.com' }),
    defineField({ name: 'mailingListHeading', title: 'Mailing list heading', type: 'string', placeholder: 'New work, first' }),
    defineField({
      name: 'mailingListText',
      title: 'Mailing list text',
      type: 'text',
      rows: 2,
      placeholder: 'An occasional note when new paintings are finished or a show opens.',
    }),
    defineField({
      name: 'heroVideoUrl',
      title: 'Studio video URL',
      type: 'url',
      description:
        'Public link to a short, muted MP4 loop of the painting process (recommended: Cloudflare R2). Shown on the About page. YouTube or Cloudflare Stream links also work.',
      validation: (r) => r.uri({ scheme: ['https'] }),
    }),
    defineField({ name: 'heroPoster', title: 'Studio video poster', type: 'image', description: 'A still frame shown while the video loads.' }),
    defineField({
      name: 'heroTagline',
      title: 'Homepage tagline',
      type: 'string',
      placeholder: 'Abstract paintings · California',
      description: 'The line under the artist’s name on the home page.',
    }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});
