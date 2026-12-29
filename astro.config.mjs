import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://dinopeng.com',
  // 必須與 repo 名稱相同，GitHub Pages 才會對應到 /blog/。
  base: '/blog',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
