import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_ORIGIN || 'https://kaddish311.github.io',
  base: process.env.SITE_BASE || '/hetero-science/',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  // Share the navigation bundle across every page and both locales.
  vite: { build: { assetsInlineLimit: 0 } },
  build: { inlineStylesheets: 'never' }
});
