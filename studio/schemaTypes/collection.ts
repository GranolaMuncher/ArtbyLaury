import { defineArrayMember, defineField, defineType } from 'sanity';

/**
 * A collection is presented like a gallery exhibition page: a full-bleed
 * cover, title, italic subtitle, dates and introduction, then its works
 * in the order set here.
 */
export const collection = defineType({
  name: 'collection',
  title: 'Collection',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'The web address: artbylaury.com/collections/<slug>',
      options: { source: 'title', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'subtitle', title: 'Subtitle', type: 'string', description: 'Optional. Shown in italic under the title.' }),
    defineField({ name: 'year', title: 'Year(s)', type: 'string', placeholder: '2024–2026' }),
    defineField({ name: 'intro', title: 'Introduction', type: 'text', rows: 5 }),
    defineField({
      name: 'coverImage',
      title: 'Cover image',
      type: 'image',
      description: 'Shown full-bleed at the top of the collection (and on the home page when featured). Defaults to the first work.',
      options: { hotspot: true, metadata: ['lqip'] },
      fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string' })],
    }),
    defineField({
      name: 'artworks',
      title: 'Works',
      type: 'array',
      description: 'The works in this collection, in the order they should appear.',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'artwork' }] })],
      validation: (r) => r.unique(),
    }),
    defineField({
      name: 'orderRank',
      title: 'Display order',
      type: 'number',
      description: 'Optional. Lower numbers appear first on the collections page.',
    }),
  ],
  orderings: [{ title: 'Display order', name: 'orderRank', by: [{ field: 'orderRank', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', subtitle: 'subtitle', works: 'artworks', media: 'coverImage' },
    prepare: ({ title, subtitle, works, media }) => ({
      title,
      media,
      subtitle: [subtitle, `${works?.length ?? 0} works`].filter(Boolean).join(' · '),
    }),
  },
});
