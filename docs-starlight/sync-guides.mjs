import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const guides = new Set([
  '/ru/user/user-quickstart-guide',
  '/ru/user/orders/orders',
  '/ru/user/sellers/commission-rates',
]);
const base = '/spree';
const mintlify = 'https://spree-ru-za100lompro.mintlify.site';

for (const guide of guides) {
  const source = await readFile(join('../docs', guide + '.mdx'), 'utf8');
  for (const [image] of source.matchAll(/\/images\/[^)\s]+/g)) {
    const destination = join('public', image);
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(join('../docs', image), destination);
  }

  const page = source
    .replaceAll(/<Note>/gm, '\n:::note\n')
    .replaceAll(/<Warning>/gm, '\n:::caution\n')
    .replaceAll(/<\/(?:Note|Warning)>/gm,  '\n:::\n')
    .replaceAll(/\]\((\/(?:images|ru\/user|user)\/[^)\s]+)\)/g, (_, url) => {
      if (url.startsWith('/images/')) return '](' + base + url + ')';

      const [path, anchor] = url.split('#');
      const target = guides.has(path) ? base + path + '/' : mintlify + path;
      return '](' + target + (anchor ? '#' + anchor : '') + ')';
    });
  const destination = join('src/content/docs', guide + '.mdx');
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, page);
}

await writeFile('src/content/docs/index.mdx', `---
title: Документация Spree 6.0.2
pagefind: false
---

- [Быстрый запуск](/spree/ru/user/user-quickstart-guide/)
- [Заказы](/spree/ru/user/orders/orders/)
- [Ставки комиссии](/spree/ru/user/sellers/commission-rates/)
`);
