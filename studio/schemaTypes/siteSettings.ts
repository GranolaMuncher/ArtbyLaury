import { defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'featuredCollection',
      title: 'Homepage collection',
      type: 'reference',
      to: [{ type: 'collection' }],
      description: 'Shown full-bleed at the top of the home page (“Now showing”).',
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
    defineField({ name: 'heroTagline', title: 'Homepage tagline', type: 'string', description: 'The short line under the headline.' }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});
