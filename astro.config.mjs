// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import { remarqueAlertes } from './src/lib/remark-alertes.mjs';

// Publié sur GitHub Pages : https://mael-bourdin.github.io/astreinte/
// SITE et BASE se surchargent pour un autre hébergement (ex. aperçu Vercel : BASE=/).
export default defineConfig({
  site: process.env.SITE ?? 'https://mael-bourdin.github.io',
  base: process.env.BASE ?? '/astreinte',
  trailingSlash: 'ignore',
  markdown: {
    // Pipeline remark/rehype : nécessaire pour le plugin des encadrés > [!WARNING].
    processor: unified({ remarkPlugins: [remarqueAlertes] }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
      defaultColor: false,
    },
  },
});
