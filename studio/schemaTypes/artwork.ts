import { defineArrayMember, defineField, defineType } from 'sanity';

export const artwork = defineType({
  name: 'artwork',
  title: 'Artwork',
  type: 'document',
  groups: [
    { name: 'details', title: 'Details', default: true },
    { name: 'sales', title: 'Sales' },
    { name: 'media', title: 'Images' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', group: 'details', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'details',
      description: 'The web address: artbylaury.com/artwork/<slug>',
      options: { source: 'title', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      group: 'details',
      options: {
        list: [
          { title: 'Original', value: 'original' },
          { title: 'Print', value: 'print' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'original',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'year', title: 'Year', type: 'number', group: 'details' }),
    defineField({ name: 'medium', title: 'Medium', type: 'string', group: 'details', placeholder: 'Acrylic on canvas' }),
    defineField({ name: 'dimensions', title: 'Dimensions', type: 'string', group: 'details', placeholder: '40 × 50 in' }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 6,
      group: 'details',
      description: 'Separate paragraphs with a blank line.',
    }),
    defineField({ name: 'featured', title: 'Feature on homepage', type: 'boolean', group: 'details', initialValue: false }),
    defineField({
      name: 'orderRank',
      title: 'Display order',
      type: 'number',
      group: 'details',
      description: 'Optional. Lower numbers appear first on the Works page.',
    }),

    // ---- Sales --------------------------------------------------------------
    defineField({
      name: 'isSold',
      title: 'Is Sold',
      type: 'boolean',
      group: 'sales',
      description:
        'Shows the “Private Collection” state instead of a buy button. Set automatically when an original sells online.',
      initialValue: false,
      hidden: ({ document }) => document?.category === 'print',
    }),
    defineField({
      name: 'saleMode',
      title: 'How collectors acquire it',
      type: 'string',
      group: 'sales',
      options: {
        list: [
          { title: 'Buy now (Stripe checkout)', value: 'buy' },
          { title: 'Price on request (inquiry form)', value: 'inquire' },
        ],
        layout: 'radio',
      },
      initialValue: 'buy',
      hidden: ({ document }) => document?.category !== 'original',
    }),
    defineField({
      name: 'price',
      title: 'Price (USD)',
      type: 'number',
      group: 'sales',
      description: 'Whole dollars. Required for “Buy now” originals.',
      hidden: ({ document }) => document?.category !== 'original',
      validation: (r) =>
        r.min(0).custom((price, ctx) => {
          const doc = ctx.document as { category?: string; saleMode?: string; isSold?: boolean } | undefined;
          if (doc?.category === 'original' && doc.saleMode === 'buy' && !doc.isSold && !price) {
            return 'Set a price, or switch to “Price on request”.';
          }
          return true;
        }),
    }),
    defineField({
      name: 'printVariants',
      title: 'Print sizes',
      type: 'array',
      group: 'sales',
      hidden: ({ document }) => document?.category !== 'print',
      validation: (r) =>
        r.custom((variants, ctx) =>
          (ctx.document as { category?: string } | undefined)?.category === 'print' &&
          !(variants as unknown[] | undefined)?.length
            ? 'Add at least one size.'
            : true,
        ),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'printVariant',
          fields: [
            defineField({
              name: 'label',
              title: 'Size & paper',
              type: 'string',
              placeholder: '12 × 16 in — Giclée, Hahnemühle Photo Rag',
              validation: (r) => r.required(),
            }),
            defineField({ name: 'price', title: 'Price (USD)', type: 'number', validation: (r) => r.required().min(1) }),
            defineField({
              name: 'creativehubProductId',
              title: 'Creativehub product ID',
              type: 'string',
              description: 'From your Creativehub product. Without it, orders are emailed to you for manual fulfilment.',
            }),
            defineField({
              name: 'creativehubPrintOptionId',
              title: 'Creativehub print option ID',
              type: 'string',
              description: 'The size/paper option for this product in Creativehub.',
            }),
          ],
          preview: {
            select: { title: 'label', price: 'price' },
            prepare: ({ title, price }) => ({ title, subtitle: price ? `$${price}` : '' }),
          },
        }),
      ],
    }),
    defineField({
      name: 'soldAt',
      title: 'Sold at',
      type: 'datetime',
      group: 'sales',
      readOnly: true,
      hidden: ({ value }) => !value,
    }),

    // ---- Images -------------------------------------------------------------
    defineField({
      name: 'image',
      title: 'Main image',
      type: 'image',
      group: 'media',
      description: 'Upload the highest-resolution photograph — the site resizes it automatically.',
      options: { hotspot: true, metadata: ['lqip', 'palette'] },
      fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string', description: 'Describe the work for screen readers.' })],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'gallery',
      title: 'Additional images',
      type: 'array',
      group: 'media',
      description: 'Details, edges, the work installed in a room…',
      of: [
        defineArrayMember({
          type: 'image',
          options: { hotspot: true, metadata: ['lqip'] },
          fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string' })],
        }),
      ],
    }),
  ],
  orderings: [
    { title: 'Display order', name: 'orderRank', by: [{ field: 'orderRank', direction: 'asc' }] },
    { title: 'Year, newest', name: 'yearDesc', by: [{ field: 'year', direction: 'desc' }] },
  ],
  preview: {
    select: { title: 'title', category: 'category', isSold: 'isSold', year: 'year', media: 'image' },
    prepare: ({ title, category, isSold, year, media }) => ({
      title,
      media,
      subtitle: [category === 'print' ? 'Print' : isSold ? 'Original · SOLD' : 'Original · Available', year]
        .filter(Boolean)
        .join(' · '),
    }),
  },
});
