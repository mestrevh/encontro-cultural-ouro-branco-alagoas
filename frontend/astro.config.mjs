// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL || 'https://encontroculturalob.com.br',
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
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
    build: {
      assetsInlineLimit: (filePath) =>
        /\.(woff2?|ttf|otf)$/i.test(filePath) ? false : undefined,
    },
  },
});
