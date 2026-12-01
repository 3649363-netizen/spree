import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://3649363-netizen.github.io',
  base: '/spree',
  integrations: [
    starlight({
      title: 'Документация Spree 6.0.2',
      locales: { root: { label: 'Русский', lang: 'ru' } },
      sidebar: [
        { label: 'Быстрый запуск', slug: 'ru/user/user-quickstart-guide' },
        { label: 'Заказы', slug: 'ru/user/orders/orders' },
        { label: 'Ставки комиссии', slug: 'ru/user/sellers/commission-rates' },
      ],
    }),
  ],
});
