import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { base, sidebar } from './navigation.mjs';

export default defineConfig({
  site: 'https://3649363-netizen.github.io',
  base,
  integrations: [
    starlight({
      title: 'Документация Spree 6.0.2',
      locales: { root: { label: 'Русский', lang: 'ru' } },
      sidebar,
    }),
  ],
});
