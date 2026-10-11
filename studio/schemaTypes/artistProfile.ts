import { defineArrayMember, defineField, defineType } from 'sanity';

export const artistProfile = defineType({
  name: 'artistProfile',
  title: 'Artist profile',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', initialValue: 'Laury' }),
    defineField({
      name: 'portrait',
      title: 'Portrait',
      type: 'image',
      options: { hotspot: true, metadata: ['lqip'] },
      fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string' })],
    }),
    defineField({ name: 'statement', title: 'Artist statement', type: 'text', rows: 4, description: 'A short paragraph or two.' }),
    defineField({ name: 'bio', title: 'Biography', type: 'text', rows: 10, description: 'Separate paragraphs with a blank line.' }),
    defineField({ name: 'process', title: 'Process', type: 'text', rows: 6 }),
    defineField({
      name: 'processImages',
      title: 'Process images',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          options: { hotspot: true, metadata: ['lqip'] },
          fields: [
            defineField({ name: 'alt', title: 'Alt text', type: 'string' }),
            defineField({ name: 'caption', title: 'Caption', type: 'string' }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'press',
      title: 'Press',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'pressItem',
          fields: [
            defineField({ name: 'title', title: 'Headline', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'publication', title: 'Publication', type: 'string' }),
            defineField({ name: 'date', title: 'Date', type: 'string', description: 'YYYY or YYYY-MM' }),
            defineField({ name: 'url', title: 'Link', type: 'url' }),
          ],
          preview: { select: { title: 'title', subtitle: 'publication' } },
        }),
      ],
    }),
    defineField({ name: 'instagram', title: 'Instagram URL', type: 'url' }),
  ],
  preview: { prepare: () => ({ title: 'Artist profile' }) },
});
