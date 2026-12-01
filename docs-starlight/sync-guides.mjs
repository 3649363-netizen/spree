import assert from 'node:assert/strict';
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { base, guides } from './navigation.mjs';

const sourceRoot = '../docs';
const outputRoot = 'src/content/docs';
const officialDocs = 'https://spreecommerce.org/docs';
const bannerSource = 'https://raw.githubusercontent.com/spree/spree/e4ee6636d9a31c73761b0c76662d15b0f9899ecb/docs/images/Spree%20Commerce%20open-source%20eCommerce%20platform%20API%20headless%20Next.js.webp';
const bannerPath = '/images/Spree%20Commerce%20open-source%20eCommerce%20platform%20API%20headless%20Next.js.webp';
const asideTypes = { Note: 'note', Warning: 'caution', Tip: 'tip' };

function rewriteLink(url) {
  const match = url.match(/^(\/[^#?]+)(.*)$/);
  if (!match) return url;

  const [, path, suffix] = match;
  if (path.startsWith('/images/')) return base + path + suffix;

  const slug = path.slice(1).replace(/\/$/, '');
  if (guides.has(slug)) return base + '/' + slug + '/' + suffix;

  assert(!slug.startsWith('ru/'), 'Unknown Russian guide: ' + url);
  return officialDocs + path + suffix;
}

function convertGuide(source) {
  return source
    .replace(/^sidebarTitle: (.*)$/m, 'sidebar:\n  label: $1')
    .replaceAll(bannerSource, bannerPath)
    .replaceAll('classname=', 'className=')
    .replaceAll(/<(Note|Warning|Tip)>([\s\S]*?)<\/\1>/g, (_, type, body) =>
      '\n:::' + asideTypes[type] + '\n' + body.trim() + '\n:::\n')
    .replaceAll(/<(CardGroup|Columns|Steps)[^>]*>|<\/(CardGroup|Columns|Steps)>/g, '')
    .replaceAll(/<Card title="([^"]*)"[^>]* href="([^"]*)"[^>]*>([\s\S]*?)<\/Card>/g,
      (_, title, url, body) => '\n**[' + title + '](' + url + ')**\n\n' + body.trim() + '\n')
    .replaceAll(/<Step title="([^"]*)">([\s\S]*?)<\/Step>/g,
      (_, title, body) => '1. **' + title + '**\n\n   ' + body.trim() + '\n')
    .replaceAll(/ *<Icon [^>]+\/>/g, '')
    .replaceAll(/\]\((\/(?!\/)[^\s)]+)\)/g, (_, url) => '](' + rewriteLink(url) + ')')
    .replaceAll(/(href|src)="(\/(?!\/)[^"]+)"/g, (_, prop, url) => prop + '="' + rewriteLink(url) + '"');
}

const files = await readdir(join(sourceRoot, 'ru/user'), { recursive: true });
const availableGuides = files.filter((file) => file.endsWith('.mdx'))
  .map((file) => 'ru/user/' + file.slice(0, -4));
assert.deepEqual([...guides].sort(), availableGuides.sort(), 'Russian guides must match documentation navigation');

await rm(outputRoot, { recursive: true, force: true });
await rm('public/images', { recursive: true, force: true });

for (const guide of guides) {
  const source = await readFile(join(sourceRoot, guide + '.mdx'), 'utf8');
  const page = convertGuide(source);
  for (const [image] of page.matchAll(/\/images\/[^)"\s?#]+/g)) {
    const path = decodeURIComponent(image.slice(1));
    const destination = join('public', path);
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(join(sourceRoot, path), destination);
  }

  const destination = join(outputRoot, guide + '.mdx');
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, page);
}

await writeFile(join(outputRoot, 'index.mdx'), `---
title: Документация Spree 6.0.2
pagefind: false
---

Руководства для операторов магазина и продавцов маркетплейса. Выберите раздел в боковом меню.

- [Быстрый запуск](${base}/ru/user/user-quickstart-guide/)
- [Заказы](${base}/ru/user/orders/orders/)
- [Панель продавца](${base}/ru/user/sellers/seller-panel/)
- [Ставки комиссии](${base}/ru/user/sellers/commission-rates/)
`);

await writeFile(join(outputRoot, '404.mdx'), `---
title: Страница не найдена
template: splash
pagefind: false
---

Проверьте адрес или воспользуйтесь поиском.

[К документации](${base}/)
`);
