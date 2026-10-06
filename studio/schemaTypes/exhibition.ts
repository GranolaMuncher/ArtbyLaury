import { defineField, defineType } from 'sanity';

export const exhibition = defineType({
  name: 'exhibition',
  title: 'Exhibition CV entry',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'kind',
      title: 'Section',
      type: 'string',
      options: {
        list: [
          { title: 'Solo exhibition', value: 'solo' },
          { title: 'Group exhibition', value: 'group' },
          { title: 'Art fair', value: 'fair' },
          { title: 'Residency', value: 'residency' },
          { title: 'Award / honor', value: 'award' },
          { title: 'Education', value: 'education' },
        ],
      },
      initialValue: 'solo',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'venue', title: 'Venue / institution', type: 'string' }),
    defineField({ name: 'city', title: 'City', type: 'string', placeholder: 'Mountain View, CA' }),
    defineField({
      name: 'startDate',
      title: 'Date',
      type: 'string',
      description: 'YYYY or YYYY-MM, e.g. 2026-09',
      validation: (r) => r.required().regex(/^\d{4}(-\d{2})?$/, { name: 'YYYY or YYYY-MM' }),
    }),
    defineField({ name: 'note', title: 'Note', type: 'string', description: 'Optional, e.g. “curated by …”' }),
  ],
  orderings: [{ title: 'Date, newest', name: 'dateDesc', by: [{ field: 'startDate', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', venue: 'venue', date: 'startDate', kind: 'kind' },
    prepare: ({ title, venue, date, kind }) => ({ title, subtitle: [date, kind, venue].filter(Boolean).join(' · ') }),
  },
});
