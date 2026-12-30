// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import vercel from '@astrojs/vercel';

// https://astro.build/config
//
// The site is static: every page is prerendered at build time. The Vercel adapter
// is kept so on-demand routes can be added later without a config change.
export default defineConfig({
  site: 'https://haringeybahai.org.uk',
  adapter: vercel(),
  integrations: [
    react(),
    tailwind()
  ]
});