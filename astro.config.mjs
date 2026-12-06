// @ts-check

import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkWikiLinks from './src/lib/remark-wiki-links.mjs';
import remarkCodeTitle, { shikiCodeTitleTransformer } from './src/lib/remark-code-title.mjs';

export default defineConfig({
  site: 'https://bsulivn.com',
  output: 'static',
  integrations: [mdx(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      defaultColor: false,
      wrap: false,
      transformers: [shikiCodeTitleTransformer()],
    },
    remarkPlugins: [remarkWikiLinks, remarkCodeTitle],
  },
});
