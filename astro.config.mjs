// @ts-check
import { defineConfig, envField } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://artbylaury.com',

  // Pages are server-rendered on Cloudflare so that new artworks and "sold"
  // status appear immediately. Static-only pages opt in with `prerender = true`.
  output: 'server',
  adapter: cloudflare({
    // Art images are transformed by Sanity's image CDN, not by Astro.
    imageService: 'passthrough',
  }),

  // No server sessions needed — avoids provisioning a KV namespace.
  session: false,

  vite: {
    plugins: [tailwindcss()],
  },

  // Typed environment variables. Secrets are read at request time from the
  // Cloudflare Worker's environment (or `.dev.vars` locally) and never bundled.
  env: {
    schema: {
      // Laury's Sanity project (not a secret). Built in on this branch so its preview build shows the real works;
      // merging to main is the launch (sample works, Preview banner and noindex all switch off).
      PUBLIC_SANITY_PROJECT_ID: envField.string({ context: 'server', access: 'public', optional: true, default: 'kzaaolu7' }),
      PUBLIC_SANITY_DATASET: envField.string({ context: 'server', access: 'public', default: 'production' }),
      PUBLIC_HERO_VIDEO_URL: envField.string({ context: 'server', access: 'public', optional: true }),
      PUBLIC_HERO_POSTER_URL: envField.string({ context: 'server', access: 'public', optional: true }),

      SANITY_WRITE_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      STRIPE_SECRET_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      STRIPE_WEBHOOK_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      STRIPE_SHIPPING_RATE_ORIGINALS: envField.string({ context: 'server', access: 'secret', optional: true }),
      STRIPE_SHIPPING_RATE_PRINTS: envField.string({ context: 'server', access: 'secret', optional: true }),
      STRIPE_AUTOMATIC_TAX: envField.string({ context: 'server', access: 'secret', optional: true }),
      IN_PERSON_CODE: envField.string({ context: 'server', access: 'secret', optional: true }),
      // `yes` opens the site at launch (see src/lib/preview.ts). A runtime variable: no rebuild needed.
      SITE_LAUNCHED: envField.string({ context: 'server', access: 'secret', optional: true }),
      CREATIVEHUB_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CREATIVEHUB_API_URL: envField.string({ context: 'server', access: 'secret', default: 'https://api.creativehub.io' }),
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      RESEND_SEGMENT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM_EMAIL: envField.string({ context: 'server', access: 'secret', default: 'Art by Laury <studio@artbylaury.com>' }),
    },
  },
});
