import { defineArrayMember, defineField, defineType } from 'sanity';

export const artistProfile = defineType({
  name: 'artistProfile',
  title: 'Artist profile',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', initialValue: 'Laury' }),
    defineField({
      name: 'headline',
      title: 'About page headline',
      type: 'string',
      placeholder: 'Paintings that begin',
      description: 'The large title at the top of the About page.',
    }),
    defineField({
      name: 'headlineEmphasis',
      title: 'Headline, second line (italic)',
      type: 'string',
      placeholder: 'where words stop.',
    }),
    defineField({
      name: 'lead',
      title: 'Opening line',
      type: 'string',
      placeholder: 'Laury does not plan a painting. She listens for one.',
      description: 'One sentence, shown large beside the portrait.',
    }),
    defineField({
      name: 'portrait',
      title: 'Portrait',
      type: 'image',
      options: { hotspot: true, metadata: ['lqip'] },
      description: 'Shown upright (4:5). Set the hotspot on her face.',
      fields: [
        defineField({ name: 'alt', title: 'Alt text', type: 'string' }),
        defineField({ name: 'caption', title: 'Caption', type: 'string', placeholder: 'Laury in the studio, California' }),
      ],
    }),
    defineField({ name: 'bio', title: 'Biography', type: 'text', rows: 10, description: 'Beside the portrait. Separate paragraphs with a blank line.' }),
    defineField({
      name: 'statement',
      title: 'Artist statement',
      type: 'text',
      rows: 6,
      description: 'Its own section under the biography. First person is fine. Separate paragraphs with a blank line.',
    }),
    defineField({
      name: 'pillars',
      title: 'Practice (three short ideas)',
      type: 'array',
      description: 'The three boxes on the About page, e.g. Intuition, Mindfulness, Landscape.',
      validation: (r) => r.max(4),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'pillar',
          fields: [
            defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'text', title: 'Text', type: 'text', rows: 2 }),
          ],
          preview: { select: { title: 'title', subtitle: 'text' } },
        }),
      ],
    }),
    defineField({ name: 'process', title: 'Process', type: 'text', rows: 6, description: 'How a painting is made. Shown with the process images.' }),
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
