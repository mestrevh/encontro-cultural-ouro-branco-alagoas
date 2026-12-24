// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL || 'https://encontroculturalob.com.br',
  output: 'static',
  devToolbar: {
    enabled: false,
  },
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'tap',
  },
  integrations: [sitemap()],

  vite: {
    plugins: [tailwindcss()],
  },
});
