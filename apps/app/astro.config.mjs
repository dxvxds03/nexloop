// @ts-check
import { defineConfig } from 'astro/config';

// Prototyp auf app.nexloop.eu: statischer Build, der Login steckt im Worker (worker/index.ts).
export default defineConfig({
  site: 'https://app.nexloop.eu',
  output: 'static',
});
