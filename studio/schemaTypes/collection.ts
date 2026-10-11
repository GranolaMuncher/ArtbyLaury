import { defineArrayMember, defineField, defineType } from 'sanity';

/** The room a collection is shown in. Presets come from docs/references/. */
export const gallerySpace = defineType({
  name: 'gallerySpace',
  title: 'Gallery space',
  type: 'object',
  options: { collapsible: true, collapsed: false },
  fields: [
    defineField({
      name: 'preset',
      title: 'Room',
      type: 'string',
      options: {
        list: [
          { title: 'Skylight hall: glass roof, partitions, soft daylight (default)', value: 'skylight' },
          { title: 'Grand hall: very high ceiling, long and monumental', value: 'grand' },
          { title: 'Fluorescent room: lower, intimate, even light', value: 'fluorescent' },
        ],
        layout: 'radio',
      },
      initialValue: 'skylight',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'wallColor',
      title: 'Wall colour',
      type: 'string',
      description: 'Optional hex colour, e.g. #f4f2ee. Leave empty for gallery white.',
      validation: (r) => r.regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, { name: 'hex colour' }),
    }),
    defineField({
      name: 'floor',
      title: 'Floor',
      type: 'string',
      options: {
        list: [
          { title: 'Pale polished concrete (default)', value: 'pale' },
          { title: 'Raw concrete', value: 'raw' },
          { title: 'Warm oak', value: 'oak' },
        ],
      },
      initialValue: 'pale',
    }),
    defineField({
      name: 'light',
      title: 'Light',
      type: 'string',
      options: {
        list: [
          { title: 'Neutral daylight (default)', value: 'neutral' },
          { title: 'Cool daylight', value: 'cool' },
          { title: 'Warm', value: 'warm' },
        ],
      },
      initialValue: 'neutral',
    }),
  ],
});

/** One stop on the walk: a piece, where it hangs, and how the path reaches it. */
export const walkthroughScene = defineType({
  name: 'walkthroughScene',
  title: 'Stop',
  type: 'object',
  fields: [
    defineField({
      name: 'artwork',
      title: 'Artwork',
      type: 'reference',
      to: [{ type: 'artwork' }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'transition',
      title: 'How the path arrives here',
      type: 'string',
      options: {
        list: [
          { title: 'Straight ahead', value: 'straight' },
          { title: 'Turn left', value: 'turnLeft' },
          { title: 'Turn right', value: 'turnRight' },
          { title: 'Around a freestanding wall', value: 'aroundWall' },
          { title: 'Through a doorway into a new room', value: 'newRoom' },
        ],
      },
      initialValue: 'straight',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'wall',
      title: 'Where it hangs',
      type: 'string',
      options: {
        list: [
          { title: 'Wall ahead', value: 'ahead' },
          { title: 'Left wall', value: 'left' },
          { title: 'Right wall', value: 'right' },
          { title: 'Freestanding wall', value: 'freestanding' },
          { title: 'Back of the freestanding wall', value: 'backOfWall' },
        ],
      },
      initialValue: 'ahead',
    }),
    defineField({
      name: 'visitors',
      title: 'Show other visitors',
      type: 'boolean',
      description: 'One or two soft figures drifting past. Never in front of the piece.',
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: 'artwork.title', transition: 'transition', wall: 'wall', media: 'artwork.image' },
    prepare: ({ title, transition, wall, media }) => ({
      title: title ?? 'Choose an artwork',
      subtitle: [transition, wall].filter(Boolean).join(' → '),
      media,
    }),
  },
});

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
    defineField({ name: 'year', title: 'Year', type: 'string', placeholder: '2026' }),
    defineField({ name: 'intro', title: 'Introduction', type: 'text', rows: 4, description: 'Shown at the entrance to the walk.' }),
    defineField({
      name: 'coverImage',
      title: 'Cover image',
      type: 'image',
      options: { hotspot: true, metadata: ['lqip'] },
      fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string' })],
    }),
    defineField({ name: 'space', title: 'Gallery space', type: 'gallerySpace' }),
    defineField({
      name: 'scenes',
      title: 'The walk',
      type: 'array',
      description: 'The route through the room, in order. 10–20 stops works best.',
      of: [defineArrayMember({ type: 'walkthroughScene' })],
      validation: (r) => r.max(24).warning('Long walks are hard on phones; consider splitting the collection.'),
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
    select: { title: 'title', scenes: 'scenes', preset: 'space.preset', media: 'coverImage' },
    prepare: ({ title, scenes, preset, media }) => ({
      title,
      media,
      subtitle: [`${scenes?.length ?? 0} stops`, preset].filter(Boolean).join(' · '),
    }),
  },
});
