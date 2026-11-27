import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tsalles.github.io',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
