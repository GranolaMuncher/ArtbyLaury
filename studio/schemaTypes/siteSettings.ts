import { defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'heroVideoUrl',
      title: 'Homepage video URL',
      type: 'url',
      description:
        'Public link to a short, muted MP4 loop (recommended: Cloudflare R2). YouTube or Cloudflare Stream links also work. Overrides PUBLIC_HERO_VIDEO_URL.',
      validation: (r) => r.uri({ scheme: ['https'] }),
    }),
    defineField({ name: 'heroPoster', title: 'Homepage video poster', type: 'image', description: 'A still frame shown while the video loads.' }),
    defineField({ name: 'heroTagline', title: 'Homepage tagline', type: 'string', description: 'The short line under the headline.' }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});
