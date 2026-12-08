// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nexloop.eu',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
