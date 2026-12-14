// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { katexOptions } from './src/lib/katexOptions.mjs';

export default defineConfig({
  // Set `site` to the public address once the site has one.
  // Load a page as soon as someone points at or touches its link.
  prefetch: { prefetchAll: true },
  integrations: [react(), mdx()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [[rehypeKatex, katexOptions]],
    }),
  },
  // Paths are spelled out so that a stray tsconfig.json in a parent folder is never picked up.
  vite: {
    tsconfig: fileURLToPath(new URL('./tsconfig.json', import.meta.url)),
    resolve: {
      tsconfigPaths: false,
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
  },
});
