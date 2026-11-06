import { defineArrayMember, defineField, defineType } from 'sanity';

const dimensionFields = [
  defineField({ name: 'width', title: 'Width (in)', type: 'number', validation: (r) => r.min(0) }),
  defineField({ name: 'height', title: 'Height (in)', type: 'number', validation: (r) => r.min(0) }),
  defineField({ name: 'depth', title: 'Depth (in)', type: 'number', validation: (r) => r.min(0) }),
];

export const artwork = defineType({
  name: 'artwork',
  title: 'Artwork',
  type: 'document',
  groups: [
    { name: 'details', title: 'Details', default: true },
    { name: 'sales', title: 'Sales' },
    { name: 'prints', title: 'Prints' },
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
    defineField({ name: 'year', title: 'Year', type: 'number', group: 'details' }),
    defineField({ name: 'medium', title: 'Medium', type: 'string', group: 'details', placeholder: 'Acrylic on canvas' }),

    // Numbers, not text: the walkthrough hangs every piece at true relative scale.
    defineField({
      name: 'width',
      title: 'Width (in)',
      type: 'number',
      group: 'details',
      description: 'Unframed. Used to hang the piece at true scale in the walkthrough.',
      validation: (r) => r.required().min(0),
    }),
    defineField({ name: 'height', title: 'Height (in)', type: 'number', group: 'details', validation: (r) => r.required().min(0) }),
    defineField({ name: 'depth', title: 'Depth (in)', type: 'number', group: 'details', description: 'Canvas or panel depth. Optional.' }),
    defineField({
      name: 'framed',
      title: 'Framed dimensions',
      type: 'object',
      group: 'details',
      description: 'Optional. Outer size including the box frame.',
      options: { collapsible: true, collapsed: true, columns: 3 },
      fields: dimensionFields,
    }),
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
      description: 'Optional. Lower numbers appear first in the shop grid.',
    }),

    // ---- Sales --------------------------------------------------------------
    defineField({
      name: 'status',
      title: 'Original',
      type: 'string',
      group: 'sales',
      description:
        'Sold shows a red dot. Set automatically when an original sells online. Not for sale shows “Private collection”.',
      options: {
        list: [
          { title: 'Available', value: 'available' },
          { title: 'Sold', value: 'sold' },
          { title: 'Not for sale', value: 'notForSale' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'available',
      validation: (r) => r.required(),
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
      hidden: ({ document }) => document?.status !== 'available',
    }),
    defineField({
      name: 'price',
      title: 'Price of the original (USD)',
      type: 'number',
      group: 'sales',
      description: 'Whole dollars. Required for “Buy now”.',
      hidden: ({ document }) => document?.status === 'notForSale',
      validation: (r) =>
        r.min(0).custom((price, ctx) => {
          const doc = ctx.document as { status?: string; saleMode?: string } | undefined;
          if (doc?.status === 'available' && doc.saleMode === 'buy' && !price) {
            return 'Set a price, or switch to “Price on request”.';
          }
          return true;
        }),
    }),
    defineField({
      name: 'soldAt',
      title: 'Sold at',
      type: 'datetime',
      group: 'sales',
      readOnly: true,
      hidden: ({ value }) => !value,
    }),
    defineField({
      name: 'soldSession',
      title: 'Sold by Stripe checkout',
      type: 'string',
      group: 'sales',
      readOnly: true,
      hidden: ({ value }) => !value,
      description: 'Set automatically by an online sale. Lets the website tell a repeated Stripe notification from a second buyer.',
    }),

    // ---- Prints -------------------------------------------------------------
    defineField({
      name: 'hasPrints',
      title: 'Prints available',
      type: 'boolean',
      group: 'prints',
      description: 'Offer archival prints of this piece, fulfilled by Creativehub.',
      initialValue: false,
    }),
    defineField({
      name: 'printVariants',
      title: 'Print sizes',
      type: 'array',
      group: 'prints',
      hidden: ({ document }) => !document?.hasPrints,
      validation: (r) =>
        r.custom((variants, ctx) =>
          (ctx.document as { hasPrints?: boolean } | undefined)?.hasPrints && !(variants as unknown[] | undefined)?.length
            ? 'Add at least one size, or turn off “Prints available”.'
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
              name: 'edition',
              title: 'Edition',
              type: 'string',
              options: {
                list: [
                  { title: 'Open edition', value: 'open' },
                  { title: 'Limited edition', value: 'limited' },
                ],
                layout: 'radio',
                direction: 'horizontal',
              },
              initialValue: 'open',
            }),
            defineField({
              name: 'editionSize',
              title: 'Edition size',
              type: 'number',
              description: 'How many prints in this edition. Must match the edition size set in Creativehub.',
              hidden: ({ parent }) => (parent as { edition?: string } | undefined)?.edition !== 'limited',
              validation: (r) =>
                r.custom((value, ctx) =>
                  (ctx.parent as { edition?: string } | undefined)?.edition === 'limited' && !(typeof value === 'number' && value >= 1)
                    ? 'Enter the edition size (1 or more).'
                    : true,
                ),
            }),
            defineField({
              name: 'editionSold',
              title: 'Sold so far',
              type: 'number',
              initialValue: 0,
              description:
                'Website sales are counted automatically. Add any sold elsewhere. Online sales stop when this reaches the edition size.',
              hidden: ({ parent }) => (parent as { edition?: string } | undefined)?.edition !== 'limited',
              validation: (r) => r.min(0).integer(),
            }),
            defineField({
              name: 'soldOut',
              title: 'Sold out',
              type: 'boolean',
              initialValue: false,
              description: 'Stop selling this size on the website now (for example, when Creativehub reports the edition sold out).',
            }),
            defineField({
              name: 'creativehubSku',
              title: 'Creativehub SKU',
              type: 'string',
              description: 'From the matching Creativehub product. Without it, orders are emailed to you for manual fulfilment.',
            }),
          ],
          preview: {
            select: {
              title: 'label',
              price: 'price',
              sku: 'creativehubSku',
              edition: 'edition',
              size: 'editionSize',
              sold: 'editionSold',
              soldOut: 'soldOut',
            },
            prepare: ({ title, price, sku, edition, size, sold, soldOut }) => ({
              title,
              subtitle: [
                edition === 'limited' ? `Limited ${sold ?? 0}/${size ?? '?'}` : 'Open edition',
                soldOut ? 'SOLD OUT' : '',
                price ? `$${price}` : '',
                sku ? `SKU ${sku}` : 'no SKU yet',
              ]
                .filter(Boolean)
                .join(' · '),
            }),
          },
        }),
      ],
    }),

    // ---- Images -------------------------------------------------------------
    defineField({
      name: 'image',
      title: 'Main image',
      type: 'image',
      group: 'media',
      description: 'Straight-on, evenly lit, colour-accurate, highest resolution. The site resizes it automatically.',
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
    select: { title: 'title', status: 'status', hasPrints: 'hasPrints', year: 'year', media: 'image' },
    prepare: ({ title, status, hasPrints, year, media }) => ({
      title,
      media,
      subtitle: [
        status === 'sold' ? '● Sold' : status === 'notForSale' ? 'Not for sale' : 'Available',
        hasPrints ? 'Prints' : null,
        year,
      ]
        .filter(Boolean)
        .join(' · '),
    }),
  },
});
