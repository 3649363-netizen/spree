import { readFileSync } from 'node:fs';

const configuration = JSON.parse(readFileSync(new URL('../docs/docs.json', import.meta.url), 'utf8'));
const russianGuide = configuration.navigation.versions
  .find(({ version }) => version === 'v6.x').tabs
  .find(({ tab }) => tab === 'User Guide').languages
  .find(({ language }) => language === 'ru');

function sidebarItem(page) {
  if (typeof page === 'string') return { slug: page };
  return { label: page.group, items: page.pages.map(sidebarItem) };
}

function guideSlugs(items) {
  return items.flatMap((item) => item.slug ? [item.slug] : guideSlugs(item.items));
}

export const base = '/spree';
export const sidebar = russianGuide.groups.map(sidebarItem);
export const guides = new Set(guideSlugs(sidebar));
