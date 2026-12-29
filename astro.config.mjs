import {defineConfig} from 'astro/config';
export default defineConfig({
  site:process.env.SITE_ORIGIN || 'https://kaddish311.github.io',
  base:process.env.SITE_BASE || (process.env.GITHUB_ACTIONS ? '/hetero-science/' : '/'),
  output:'static',
  trailingSlash:'always',
  devToolbar:{enabled:false}
});
